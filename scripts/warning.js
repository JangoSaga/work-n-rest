let time = 30;
const timerEl = document.getElementById("timer");
const circle = document.querySelector(".progress-ring-circle");
const radius = circle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;

circle.style.strokeDasharray = `${circumference} ${circumference}`;
circle.style.strokeDashoffset = circumference;

function setProgress(percent) {
  const offset = circumference - (percent / 100) * circumference;
  circle.style.strokeDashoffset = offset;
}

const interval = setInterval(() => {
  time--;
  timerEl.textContent = time;
  setProgress((time / 30) * 100);

  if (time <= 0) {
    clearInterval(interval);
    window.history.back();
  }
}, 1000);

document.getElementById("goBack").addEventListener("click", () => {
  clearInterval(interval);
  window.history.back();
});
