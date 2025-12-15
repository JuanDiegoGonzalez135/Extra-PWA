const openCameraBtn = document.getElementById('openCamera');
const takePhotoBtn = document.getElementById('takePhoto');
const video = document.getElementById('video');
const canvas = document.createElement('canvas');
const cameraContainer = document.getElementById('cameraContainer');
let photoContainer = document.getElementById('photoContainer');

if (!photoContainer) {
    photoContainer = document.createElement('div');
    photoContainer.id = 'photoContainer';
    document.body.appendChild(
        photoContainer
    );
}

let useFrontCamera = false;
let currentStream = null;

async function openCamera() {
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
    }

    const constraints = {
        video: { facingMode: useFrontCamera ? "user" : "environment" }
    };

    try {
        currentStream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = currentStream;
        cameraContainer.style.display = 'block';
    } catch (error) {
        alert('No se pudo acceder a la cámara: ' + error);
    }
}

takePhotoBtn.addEventListener('click', () => {
    const context = canvas.getContext('2d');

    //pedir geolocalización
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            const url = `https://www.google.com/maps?q=${lat},${lon}`;
            // Ajusta el tamaño del canvas al tamaño real del video
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = canvas.toDataURL('image/png');

            //mandar imagen con cooordenadas
            const img = document.createElement('img');
            img.src = imageData;
            img.alt = 'Foto tomada';
            const imagen = innerHtml = `<div style="margin:10px; display:inline-block;">
    <img src="${imageData}" alt="Foto tomada" style="width:150px; height:auto; display:block;">
    <br><span>Lat: ${lat} Lon: ${lon}</span>
    p<br><a href="${url}" target="_blank">Ver en mapa</a>
    </div>`;
            photoContainer.innerHTML += imagen;

            // Apagar cámara después de tomar la foto
            if (currentStream) {
                currentStream.getTracks().forEach(track => track.stop());
                currentStream = null;
            }
            cameraContainer.style.display = 'none';
        }), (error) => {
            alert('Error al obtener la geolocalización: ' + error.message);
        });
    } else {
        alert('Geolocalización no es soportada por este navegador.');
    }
});

// 🔄 Alternar entre cámaras
const switchCameraBtn = document.createElement('button');
switchCameraBtn.textContent = 'Cambiar Cámara';
switchCameraBtn.style.margin = '5px';
switchCameraBtn.addEventListener('click', () => {
    useFrontCamera = !useFrontCamera;
    openCamera();
});
cameraContainer.appendChild(switchCameraBtn);

// 🟢 Abrir cámara al presionar el botón principal
openCameraBtn.addEventListener('click', openCamera);

// Registrar Service Worker para PWA
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
        .then(() => console.log('Service Worker registrado correctamente'))
        .catch(err => console.error('Error al registrar el SW:', err));
}   