const video = document.querySelector("#camera");
const canvas = document.querySelector("#photo");
const captureButton = document.querySelector("#capture");
const switchButton = document.querySelector("#switch-camera");
const downloadLink = document.querySelector("#download");
const permissionMessage = document.querySelector("#permission-message");
const errorMessage = document.querySelector("#error");
const cameraStatus = document.querySelector("#camera-status");
const flash = document.querySelector("#flash");

let stream = null;
let facingMode = "environment";

async function startCamera() {
  errorMessage.textContent = "";
  captureButton.disabled = true;
  switchButton.disabled = true;
  cameraStatus.className = "camera-status";
  cameraStatus.innerHTML = "<span></span> Connecting";

  if (!navigator.mediaDevices?.getUserMedia) {
    permissionMessage.hidden = false;
    cameraStatus.className = "camera-status error";
    cameraStatus.innerHTML = "<span></span> Camera unavailable";
    errorMessage.textContent =
      "Camera access is not supported in this browser.";
    return;
  }

  try {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facingMode } },
      audio: false,
    });

    video.srcObject = stream;
    video.classList.toggle("mirrored", facingMode === "user");
    await video.play();
    permissionMessage.hidden = true;
    captureButton.disabled = false;
    cameraStatus.className = "camera-status ready";
    cameraStatus.innerHTML = "<span></span> Camera ready";

    const devices = await navigator.mediaDevices.enumerateDevices();
    const cameras = devices.filter((device) => device.kind === "videoinput");
    switchButton.disabled = cameras.length < 2;
  } catch (error) {
    permissionMessage.hidden = false;
    cameraStatus.className = "camera-status error";
    cameraStatus.innerHTML = "<span></span> Camera offline";
    errorMessage.textContent =
      error.name === "NotAllowedError"
        ? "Camera permission was denied. Enable it in your browser settings."
        : "The camera could not be started.";
  }
}

function takePhoto() {
  const width = video.videoWidth;
  const height = video.videoHeight;

  if (!width || !height) {
    errorMessage.textContent = "Wait for the camera preview to load.";
    return;
  }

  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.drawImage(video, 0, 0, width, height);

  const photoUrl = canvas.toDataURL("image/jpeg", 0.92);
  downloadLink.href = photoUrl;
  downloadLink.hidden = false;

  video.hidden = true;
  canvas.style.display = "block";
  captureButton.querySelector(".capture-ring").style.background = "#aaa8ff";
  flash.classList.remove("active");
  void flash.offsetWidth;
  flash.classList.add("active");
}

function resetPreview() {
  video.hidden = false;
  canvas.style.display = "none";
  downloadLink.hidden = true;
  captureButton.querySelector(".capture-ring").style.background = "";
}

captureButton.addEventListener("click", () => {
  if (downloadLink.hidden) {
    takePhoto();
  } else {
    resetPreview();
  }
});

switchButton.addEventListener("click", () => {
  facingMode = facingMode === "environment" ? "user" : "environment";
  resetPreview();
  startCamera();
});

window.addEventListener("beforeunload", () => {
  stream?.getTracks().forEach((track) => track.stop());
});

startCamera();
