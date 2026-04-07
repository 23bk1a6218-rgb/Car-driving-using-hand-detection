
let video;
let hands;
let handResults = [];

let carX = 400;
let carY = 350;
let carSpeed = 0;
let maxSpeed = 5;

let roadLines = [];

function setup() {
    createCanvas(800, 400);

    // Webcam
    video = createCapture(VIDEO);
    video.size(320, 240);
    video.hide();

    // MediaPipe Hands
    hands = new Hands({
        locateFile: (file) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });

    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });

    hands.onResults(onResults);

    // Camera
    const camera = new Camera(video.elt, {
        onFrame: async () => {
            await hands.send({ image: video.elt });
        },
        width: 320,
        height: 240
    });
    camera.start();

    // Road lines
    for (let i = 0; i < 10; i++) {
        roadLines.push({ x: 400, y: i * 50 });
    }
}

// Get hand data
function onResults(results) {
    handResults = results.multiHandLandmarks || [];
}

function draw() {
    background(135, 206, 235); // Sky

    // Road
    fill(50);
    rect(300, 0, 200, 400);

    // Road lines
    fill(255);
    for (let line of roadLines) {
        rect(line.x - 5, line.y, 10, 20);
        line.y += carSpeed;
        if (line.y > 400) line.y = -20;
    }

    // Car
    fill(255, 0, 0);
    rect(carX - 20, carY - 30, 40, 60);

    // Hand control
    if (handResults.length > 0) {
        let landmarks = handResults[0];

        let wrist = landmarks[0];
        let indexTip = landmarks[8];
        let thumbTip = landmarks[4];

        let distance = dist(
            indexTip.x * width,
            indexTip.y * height,
            thumbTip.x * width,
            thumbTip.y * height
        );

        // ✋ Open hand → Accelerate
        if (distance > 40) {
            carSpeed = min(carSpeed + 0.1, maxSpeed);
        }
        // ✊ Closed hand → Brake
        else {
            carSpeed = max(carSpeed - 0.2, 0);
        }

        // Steering
        let handX = wrist.x * width;

        if (handX < width / 2 - 50) {
            carX = max(carX - 2, 320);
        } else if (handX > width / 2 + 50) {
            carX = min(carX + 2, 480);
        }
    }

    // Move car
    carY -= carSpeed;
    if (carY < -30) carY = 430;

    // Camera view
    image(video, 0, 0, 320, 240);

    // Draw landmarks
    if (handResults.length > 0) {
        let landmarks = handResults[0];
        stroke(0, 255, 0);
        strokeWeight(5);

        for (let lm of landmarks) {
            point(lm.x * 320, lm.y * 240);
        }
    }
}
