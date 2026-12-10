# Refine an RGBA person matte: crisp alpha, edge colour decontamination,
# warm face-tracked key light, gentle sharpening. Colours come from the raw clip.
# usage: refine_matte.py RAW.mp4 MATTE.mov OUT.mov [preview_dir]
import sys, os, subprocess, numpy as np, cv2
raw, matte, out = sys.argv[1:4]
prev_dir = sys.argv[4] if len(sys.argv) > 4 else None
W, H = 1280, 720
rd = lambda cmd: subprocess.Popen(cmd, stdout=subprocess.PIPE)
src = rd(["ffmpeg","-v","error","-i",raw,"-f","rawvideo","-pix_fmt","rgb24","-"])
mat = rd(["ffmpeg","-v","error","-i",matte,"-f","rawvideo","-pix_fmt","rgba","-"])
enc = subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgba","-s",f"{W}x{H}","-r","30","-i","-",
    "-c:v","prores_ks","-profile:v","4444","-pix_fmt","yuva444p10le","-alpha_bits","16",out], stdin=subprocess.PIPE)
face_det = cv2.FaceDetectorYN.create(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "models", "face_yunet.onnx"), "", (640, 360), 0.7)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
k3 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
k5 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
face = None  # smoothed (cx, cy, w)
n = 0
while True:
    b1 = src.stdout.read(W*H*3); b2 = mat.stdout.read(W*H*4)
    if len(b1) < W*H*3 or len(b2) < W*H*4: break
    img = np.frombuffer(b1, np.uint8).reshape(H, W, 3).astype(np.float32) / 255
    a = np.frombuffer(b2, np.uint8).reshape(H, W, 4)[..., 3].astype(np.float32) / 255

    # 1) crisp alpha: contrast curve, 1px choke, light anti-alias
    t = np.clip((a - 0.30) / 0.45, 0, 1); a2 = t * t * (3 - 2 * t)
    a2 = cv2.erode(a2, k3)
    a2 = cv2.GaussianBlur(a2, (0, 0), 0.7)
    a2[a2 < 0.02] = 0

    # 2) decontaminate edges: fill colour from solid interior foreground
    core = cv2.erode((a > 0.97).astype(np.float32), k5, iterations=1)
    num = cv2.GaussianBlur(img * core[..., None], (0, 0), 6)
    den = cv2.GaussianBlur(core, (0, 0), 6)[..., None]
    fill = num / np.maximum(den, 1e-4)
    band = np.clip(1 - cv2.GaussianBlur(core, (0, 0), 1.2), 0, 1)[..., None]  # 1 near edge, 0 inside
    band = np.where(den > 1e-3, band, 0)
    rgb = img * (1 - band) + fill * band

    # 3) face-tracked warm key light + grade
    if n % 2 == 0:
        small = cv2.resize((img[..., ::-1] * 255).astype(np.uint8), (640, 360))
        _, fs = face_det.detect(small)
        if fs is not None and len(fs):
            x, y, w, h = max(fs, key=lambda f: f[2] * f[3])[:4] * 2
            m = np.array([x + w / 2, y + h / 2, w], np.float32)
            face = m if face is None else face * 0.8 + m * 0.2
    if face is None: face = np.array([W / 2, H * 0.4, 220], np.float32)
    cx, cy, fw = face
    # key from camera-left, slightly above eye line
    kx, ky, s = cx - 0.25 * fw, cy - 0.15 * fw, 1.1 * fw
    key = np.exp(-(((xx - kx) ** 2) + ((yy - ky) ** 2) * 0.8) / (2 * s * s))
    lin = rgb ** 2.2
    warm = np.array([1.0, 0.89, 0.76], np.float32)
    lin = lin * (1.10 + 0.45 * key[..., None] * warm)   # overall +exposure, warm key on face
    lin = lin * np.array([1.03, 1.0, 0.95], np.float32)  # slight warm balance
    rgb = np.clip(lin, 0, None) ** (1 / 2.2)
    rgb = rgb / (1 + 0.25 * np.clip(rgb - 0.85, 0, None) * 4)  # soft highlight roll-off
    # mild S-curve + saturation
    rgb = np.clip(rgb, 0, 1); rgb = rgb + 0.25 * rgb * (1 - rgb) * (2 * rgb - 1)
    lum = rgb.mean(2, keepdims=True); rgb = lum + (rgb - lum) * 1.02
    # 4) sharpen (unsharp mask)
    blur = cv2.GaussianBlur(rgb, (0, 0), 1.3)
    rgb = np.clip(rgb + 0.55 * (rgb - blur), 0, 1)

    rgba = np.dstack([rgb, a2])
    enc.stdin.write((rgba * 255 + 0.5).astype(np.uint8).tobytes())
    if prev_dir and n in (30, 240, 450):
        bg = np.zeros_like(rgb); bg[:] = (0.1, 0.1, 0.13)
        comp = rgb * a2[..., None] + bg * (1 - a2[..., None])
        cv2.imwrite(os.path.join(prev_dir, f"ref{n}.png"), (comp[..., ::-1] * 255).astype(np.uint8))
    n += 1
enc.stdin.close(); enc.wait(); print("frames", n)
