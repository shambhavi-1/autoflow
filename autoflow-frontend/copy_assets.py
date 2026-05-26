import os
import shutil

FRONTEND_DIR = r"d:\college-s\New project\autoflow-frontend"
PUBLIC_DIR = os.path.join(FRONTEND_DIR, "public")
UPLOADS_DIR = os.path.join(PUBLIC_DIR, "uploads")

os.makedirs(UPLOADS_DIR, exist_ok=True)

# Direct file copies (source filename in public/ -> target filename in public/uploads/)
file_mapping = {
    # Main hero slideshow
    "SMNUBE01.jpg.webp": ["NUBE01.jpg.webp", "SMNUBE01.jpg.webp"],
    "SMNUBE08.jpg.webp": ["NUBE08.jpg.webp", "SMNUBE08.jpg.webp"],
    "SMNUBE_01_4.jpg.webp": ["NUBE_01_4.jpg.webp", "SMNUBE_01_4.jpg.webp"],
    
    # Header videos
    "NUBEHeader01.mp4": ["NUBEHeader01.mp4"],
    "NUBEHeader.mp4": ["NUBEHeader.mp4"],
    "NUBEHeader05.mp4": ["NUBEHeader05.mp4"],
    
    # Favicon
    "EspacioLaNube_Nube01Card.jpg.webp": ["Favicon.png.webp"],
    
    # Cards info / signals cards from content-overrides.js
    "SM68ba9e452e314_Cloud903MiguelngelMaurecopia.jpg.webp": ["68ba9e452e314_Cloud903MiguelngelMaurecopia.jpg.webp"],
    "SM20210618_132623.jpg.webp": ["NubeVIIIGiraCopaAmricaSanMiguel2024AlbertoMonteagudoBarcelona21.jpg.webp"],
    "SMEspacioLaNubeNube02Card.png.webp": ["NUBE_02_9.jpg.webp"],
    "SM68517f891a303_EspacioLaNubeNube04Card.jpg.webp": ["NUBE_04_8.jpg"],
    "SMNUBE08.jpg.webp": ["68556444763f4_NUBE_08_2.jpg.webp"],
    "EspacioLaNube_Nube05Card.jpg.webp": ["team1.jpg"],
    "EspacioLaNube_Nube06Card.jpg.webp": ["team.jpg"],
}

print("Starting to copy assets from public/ to public/uploads/...")

for src_name, targets in file_mapping.items():
    src_path = os.path.join(PUBLIC_DIR, src_name)
    if not os.path.exists(src_path):
        print(f"[WARNING] Source file not found: {src_path}")
        continue
        
    for target_name in targets:
        dest_path = os.path.join(UPLOADS_DIR, target_name)
        try:
            shutil.copy2(src_path, dest_path)
            print(f"[SUCCESS] Copied {src_name} -> {target_name} ({os.path.getsize(dest_path)} bytes)")
        except Exception as e:
            print(f"[ERROR] Failed to copy {src_name} -> {target_name}: {e}")

# Copy all webp and png files from public/ to public/uploads/ just in case there are other files referenced!
for filename in os.listdir(PUBLIC_DIR):
    src_path = os.path.join(PUBLIC_DIR, filename)
    if os.path.isfile(src_path) and filename.endswith((".webp", ".png", ".jpg", ".mp4")):
        dest_path = os.path.join(UPLOADS_DIR, filename)
        if not os.path.exists(dest_path):
            try:
                shutil.copy2(src_path, dest_path)
                print(f"[EXTRA SUCCESS] Copied fallback {filename} -> uploads/{filename}")
            except Exception as e:
                pass

print("\nAsset copy and localization complete!")
