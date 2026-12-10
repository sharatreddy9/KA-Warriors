
from security import (
    generate_key,
    encrypt_file,
    decrypt_file,
    calculate_sha256,
    verify_integrity
)

# 1. Create a sample question paper
with open("sample_paper.txt", "w") as file:
    file.write("Ghost Paper - Confidential Question Paper")

# 2. Generate AES-256 key
key = generate_key()

# 3. Calculate original SHA-256 hash
original_hash = calculate_sha256("sample_paper.txt")

# 4. Encrypt the question paper
encrypt_file("sample_paper.txt", "paper.enc", key)
print("AES-256 encryption successful!")

# 5. Decrypt the question paper
decrypt_file("paper.enc", "restored_paper.txt", key)
print("Decryption successful!")

# 6. Verify integrity
if verify_integrity("restored_paper.txt", original_hash):
    print("SHA-256: Integrity verified!")
else:
    print("SHA-256: Integrity failed!")

# 7. Test modified paper
with open("restored_paper.txt", "a") as file:
    file.write(" Modified content")

if not verify_integrity("restored_paper.txt", original_hash):
    print("Tampering detected successfully!")

