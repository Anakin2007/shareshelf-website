// Firebase config placeholder
// Replace this section with your Firebase config after we set it up
// const firebaseConfig = {
//   apiKey: "",
//   authDomain: "",
//   projectId: "",
//   storageBucket: "",
//   messagingSenderId: "",
//   appId: ""
// };

// Form Navigation
const steps = document.querySelectorAll('.form-step');
let currentStep = 0;

document.querySelectorAll('.next').forEach(btn => {
    btn.addEventListener('click', () => {
        steps[currentStep].classList.remove('active');
        currentStep++;
        steps[currentStep].classList.add('active');
    });
});

document.querySelectorAll('.prev').forEach(btn => {
    btn.addEventListener('click', () => {
        steps[currentStep].classList.remove('active');
        currentStep--;
        steps[currentStep].classList.add('active');
    });
});

document.getElementById('donationForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert("Donation submitted! (Firestore will activate when Firebase config is added)");
});
