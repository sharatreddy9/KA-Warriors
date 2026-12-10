
import os
import hashlib
import hmac

from pathlib import Path
from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


# GHOST PAPER security constants
KEY_SIZE = 32          # 256 bits
NONCE_SIZE = 12        # 96 bits
TAG_SIZE = 16          # 128 bits


def generate_key():
    """Generate a secure 256-bit AES key."""
    return AESGCM.generate_key(bit_length=256)


def validate_key(key):
    """Validate AES-256 key length."""
    if not isinstance(key, bytes) or len(key) != KEY_SIZE:
        raise ValueError("Invalid AES key. A 32-byte key is required.")


def encrypt_file(input_path, encrypted_path, key, aad=None):
    """Encrypt an examination paper using AES-256-GCM."""

    validate_key(key)

    input_path = Path(input_path)
    encrypted_path = Path(encrypted_path)

    if not input_path.is_file():
        raise FileNotFoundError("Input paper does not exist.")

    if input_path.resolve() == encrypted_path.resolve():
        raise ValueError("Input and output paths must be different.")

    with input_path.open("rb") as file:
        data = file.read()

    aes = AESGCM(key)

    # Generate a unique random nonce for each encryption.
    nonce = os.urandom(NONCE_SIZE)

    # Encrypt and authenticate the paper.
    encrypted_data = aes.encrypt(nonce, data, aad)

    # File format: nonce + ciphertext + authentication tag.
    encrypted_path.parent.mkdir(parents=True, exist_ok=True)

    with encrypted_path.open("wb") as file:
        file.write(nonce + encrypted_data)


def decrypt_file(encrypted_path, output_path, key, aad=None):
    """Authenticate and decrypt an examination paper."""

    validate_key(key)

    encrypted_path = Path(encrypted_path)
    output_path = Path(output_path)

    if not encrypted_path.is_file():
        raise FileNotFoundError("Encrypted paper does not exist.")

    if encrypted_path.resolve() == output_path.resolve():
        raise ValueError("Input and output paths must be different.")

    with encrypted_path.open("rb") as file:
        data = file.read()

    # Minimum size = nonce + authentication tag.
    if len(data) < NONCE_SIZE + TAG_SIZE:
        raise ValueError("Encrypted file is incomplete or invalid.")

    nonce = data[:NONCE_SIZE]
    encrypted_data = data[NONCE_SIZE:]

    aes = AESGCM(key)

    try:
        # Decryption succeeds only if authentication is valid.
        decrypted_data = aes.decrypt(nonce, encrypted_data, aad)

    except InvalidTag:
        raise ValueError(
            "SECURITY ALERT: Paper authentication failed. "
            "The key, encrypted data or AAD may be incorrect."
        ) from None

    output_path.parent.mkdir(parents=True, exist_ok=True)

    with output_path.open("wb") as file:
        file.write(decrypted_data)


def calculate_sha256(file_path):
    """Calculate SHA-256 fingerprint of a file."""

    sha256 = hashlib.sha256()

    with open(file_path, "rb") as file:
        for chunk in iter(lambda: file.read(4096), b""):
            sha256.update(chunk)

    return sha256.hexdigest()


def verify_integrity(file_path, original_hash):
    """Verify file integrity against a trusted SHA-256 hash."""

    if not isinstance(original_hash, str):
        return False

    if len(original_hash) != 64:
        return False

    try:
        bytes.fromhex(original_hash)
        current_hash = calculate_sha256(file_path)

        return hmac.compare_digest(
            current_hash,
            original_hash.lower()
        )

    except (OSError, ValueError):
        return False
