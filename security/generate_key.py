
from security import generate_key

key = generate_key()

with open("key.bin", "wb") as file:
    file.write(key)

print("AES-256 key generated successfully!")
