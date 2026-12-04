const video = document.querySelector("#camera");
const canvas = document.querySelector("#photo");
const captureButton = document.querySelector("#capture");
const switchButton = document.querySelector("#switch-camera");
const downloadLink = document.querySelector("#download");
const permissionMessage = document.querySelector("#permission-message");
const errorMessage = document.querySelector("#error");

let stream = null;
let facingMode = "environment";

async function startCamera() {
  errorMessage.textContent = "";
  captureButton.disabled = true;
  switchButton.disabled = true;

  if (!navigator.mediaDevices?.getUserMedia) {
    permissionMessage.hidden = false;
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
    await video.play();
    permissionMessage.hidden = true;
    captureButton.disabled = false;
    switchButton.disabled = stream.getVideoTracks().length < 2 ? false : false;
  } catch (error) {
    permissionMessage.hidden = false;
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
