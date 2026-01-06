let wheelCanvas = document.getElementById('wheel');
let ctx = wheelCanvas.getContext('2d');
let currentAngle = 0;
let isSpinning = false;
let userEmail = '';

// Default sections (will be updated from backend potentially, but hardcoded for now to match)
const sections = [
    {label: "1000 Rs", color: "#FF0000"},
    {label: "50 Rs", color: "#FF7F00"},
    {label: "10 Rs", color: "#FFFF00"},
    {label: "5 Rs", color: "#00FF00"},
    {label: "4 Rs", color: "#0000FF"},
    {label: "3 Rs", color: "#4B0082"},
    {label: "2 Rs", color: "#9400D3"},
    {label: "1 Rs", color: "#FF1493"},
];

const numSections = sections.length;
const arcSize = (2 * Math.PI) / numSections;

function drawWheel() {
    ctx.clearRect(0, 0, 500, 500);
    const centerX = 250;
    const centerY = 250;
    const radius = 240;

    for (let i = 0; i < numSections; i++) {
        const angle = currentAngle + i * arcSize;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, angle, angle + arcSize);
        ctx.lineTo(centerX, centerY);
        ctx.fillStyle = sections[i].color;
        ctx.fill();
        ctx.stroke();

        // Text
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(angle + arcSize / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "black";
        ctx.font = "bold 20px Arial";
        ctx.fillText(sections[i].label, radius - 10, 10);
        ctx.restore();
    }
}

drawWheel();

async function startSpin() {
    const emailInput = document.getElementById('email');
    const spinBtn = document.getElementById('spin-btn');
    userEmail = emailInput.value;

    if (!userEmail) {
        document.getElementById('error-msg').innerText = "Please enter a valid email.";
        return;
    }

    spinBtn.disabled = true;

    // Call backend
    try {
        const response = await fetch('/api/spin', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({email: userEmail})
        });
        
        const data = await response.json();

        if (!response.ok) {
            document.getElementById('error-msg').innerText = data.error;
            spinBtn.disabled = false;
            if (data.prize) {
                 // If user already played, maybe show the result?
                 alert("You already played! You won: " + data.prize);
            }
            return;
        }

        // Hide login, show wheel
        document.getElementById('login-section').classList.add('hidden');
        document.getElementById('wheel-section').classList.remove('hidden');

        // Determine target angle
        // The arrow is at 0 degrees (right side) in standard canvas? 
        // No, I drew arrow at right (-20px). 
        // 0 angle in arc is usually 3 o'clock (right).
        // My arrow is at right. So target index should be at 0 radians.
        
        // Wait, let's check rotation logic.
        // If I rotate wheel, the slice at 0 angle is what lands on the arrow (at 3 o'clock).
        // data.index is the index of the winning section in the array.
        // We want sections[data.index] to align with 0 radians (3 o'clock) eventually.
        // Initially, section 0 starts at currentAngle.
        // Target: currentAngle + i * arcSize = 2 * PI * K (where K is int) - adjustment?
        
        // Let's simplify. Spin for a few rounds + specific offset.
        // To land section `i` at 0 (right), the wheel needs to be rotated such that the center of section `i` is at 0.
        // Section `i` spans from `angle + i*arc` to `angle + (i+1)*arc`.
        // Center of section `i` is `angle + (i+0.5)*arc`.
        // We want `angle + (i+0.5)*arc = 0` (modulo 2PI).
        // So `angle = - (i+0.5)*arc`.
        
        // Let's spin 5 times (5 * 2PI) + target angle.
        const targetIndex = data.index;
        const spinRounds = 5;
        const targetRotation = -(targetIndex + 0.5) * arcSize; 
        
        // We want to end at `targetRotation`.
        // Current is `currentAngle`.
        // Delta = targetRotation - currentAngle.
        // We add 5 * 2PI to Delta to make it spin forward.
        // But since targetRotation is negative/specific, we might need to adjust.
        
        // Let's just set destination angle.
        // Destination = currentAngle + (5 * 2 * Math.PI) + (something to align targetIndex)
        
        // Actually simpler:
        // We want the final `currentAngle` to be such that `currentAngle + (targetIndex + 0.5)*arcSize % 2PI == 0`.
        // So `FinalAngle = K*2PI - (targetIndex + 0.5)*arcSize`.
        
        const finalAngle = (spinRounds * 2 * Math.PI) - (targetIndex + 0.5) * arcSize;
        
        animateSpin(finalAngle, data.result);

    } catch (e) {
        console.error(e);
        document.getElementById('error-msg').innerText = "An error occurred.";
        spinBtn.disabled = false;
    }
}

function animateSpin(destinationAngle, resultLabel) {
    const duration = 5000; // ms
    const startTime = performance.now();
    const startAngle = currentAngle;

    function animate(time) {
        const elapsed = time - startTime;
        const t = Math.min(1, elapsed / duration);
        
        // Ease out cubic
        const ease = 1 - Math.pow(1 - t, 3);
        
        currentAngle = startAngle + (destinationAngle - startAngle) * ease;
        drawWheel();

        if (t < 1) {
            requestAnimationFrame(animate);
        } else {
            // Finished
            showResult(resultLabel);
        }
    }
    requestAnimationFrame(animate);
}

function showResult(prize) {
    document.getElementById('prize-text').innerText = prize;
    document.getElementById('user-email-display').innerText = userEmail;
    document.getElementById('result-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('result-modal').classList.add('hidden');
    // Maybe reset or redirect?
    location.reload();
}

function shareSnapshot() {
    const captureArea = document.getElementById('capture-area');
    html2canvas(captureArea).then(canvas => {
        // Convert to image and download/share
        const link = document.createElement('a');
        link.download = 'spin-result.png';
        link.href = canvas.toDataURL();
        link.click();
    });
}
