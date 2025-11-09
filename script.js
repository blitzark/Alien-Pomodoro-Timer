// script.js
class PomodoroTimer {
    constructor() {
        this.sessions = {
            focus: 25 * 60,
            short: 5 * 60,
            long: 15 * 60
        };

        this.currentSession = 'focus';
        this.timeLeft = this.sessions.focus;
        this.totalTime = this.sessions.focus;
        this.isRunning = false;
        this.interval = null;

        this.initializeData();
        this.initializeElements();
        this.attachEventListeners();
        this.updateDisplay();
        this.checkStreak();
    }

    initializeData() {
        const today = new Date().toDateString();
        let data = JSON.parse(localStorage.getItem('pomodoroData')) || {
            lastStudyDate: today,
            currentStreak: 0,
            totalCrowns: 0,
            crownsToday: 0,
            lastResetCheck: today
        };

        // Reset crowns harian jika hari berbeda
        if (data.lastResetCheck !== today) {
            data.crownsToday = 0;
            data.lastResetCheck = today;
        }

        this.data = data;
        this.saveData();
    }

    initializeElements() {
        this.timerText = document.getElementById('timerText');
        this.sessionType = document.getElementById('sessionType');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.skipBtn = document.getElementById('skipBtn');
        this.alienCharacter = document.getElementById('alienCharacter');
        this.alienStatus = document.getElementById('alienStatus');
        this.crown = document.getElementById('crown');
        this.progressFill = document.getElementById('progressFill');
        this.crownAnimation = document.getElementById('crownAnimation');
        this.explosionEffect = document.getElementById('explosionEffect');
        this.streakWarning = document.getElementById('streakWarning');
        this.warningText = document.getElementById('warningText');

        // Stats
        this.crownsToday = document.getElementById('crownsToday');
        this.currentStreak = document.getElementById('currentStreak');
        this.totalCrowns = document.getElementById('totalCrowns');

        this.updateStats();
    }

    attachEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.skipBtn.addEventListener('click', () => this.skip());

        document.querySelectorAll('.session-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.getAttribute('data-type');
                this.changeSession(type);
            });
        });

        document.getElementById('explosionOkBtn').addEventListener('click', () => {
            this.explosionEffect.classList.add('hidden');
        });
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.startBtn.classList.add('hidden');
            this.pauseBtn.classList.remove('hidden');

            this.interval = setInterval(() => {
                this.timeLeft--;
                this.updateDisplay();
                this.updateProgress();

                if (this.timeLeft <= 0) {
                    this.completeSession();
                }
            }, 1000);

            this.updateAlienState();
        }
    }

    pause() {
        this.isRunning = false;
        clearInterval(this.interval);
        this.startBtn.classList.remove('hidden');
        this.pauseBtn.classList.add('hidden');
    }

    reset() {
        this.pause();
        this.timeLeft = this.sessions[this.currentSession];
        this.totalTime = this.sessions[this.currentSession];
        this.updateDisplay();
        this.updateProgress();
        this.updateAlienState();
    }

    skip() {
        this.pause();
        this.completeSession();
    }

    changeSession(type) {
        if (!this.isRunning) {
            this.currentSession = type;
            this.timeLeft = this.sessions[type];
            this.totalTime = this.sessions[type];

            document.querySelectorAll('.session-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            document.querySelector(`[data-type="${type}"]`).classList.add('active');

            this.updateDisplay();
            this.updateProgress();
            this.updateAlienState();
        }
    }

    completeSession() {
        this.pause();

        if (this.currentSession === 'focus') {
            this.addCrown();
            this.showCrownAnimation();
            this.updateStudyDate();

            // Auto switch ke short break
            setTimeout(() => {
                this.changeSession('short');
            }, 2000);
        } else {
            // Selesai break, kembali ke focus
            this.changeSession('focus');
        }
    }

    addCrown() {
        this.data.crownsToday++;
        this.data.totalCrowns++;
        this.saveData();
        this.updateStats();

        // Show crown on alien
        this.crown.classList.remove('hidden');
        setTimeout(() => {
            this.crown.classList.add('hidden');
        }, 5000);
    }

    showCrownAnimation() {
        this.crownAnimation.classList.remove('hidden');
        setTimeout(() => {
            this.crownAnimation.classList.add('hidden');
        }, 2000);
    }

    updateStudyDate() {
        const today = new Date().toDateString();
        const lastDate = new Date(this.data.lastStudyDate);
        const todayDate = new Date(today);

        const diffTime = Math.abs(todayDate - lastDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            this.data.currentStreak++;
        } else if (diffDays === 0) {
            // Same day, do nothing
        } else {
            this.data.currentStreak = 1;
        }

        this.data.lastStudyDate = today;
        this.saveData();
        this.updateStats();
    }

    checkStreak() {
        const today = new Date();
        const lastDate = new Date(this.data.lastStudyDate);

        const diffTime = Math.abs(today - lastDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays >= 3) {
            this.explode();
        } else if (diffDays >= 2) {
            this.showWarning(3 - diffDays);
        }
    }

    showWarning(daysLeft) {
        this.streakWarning.classList.remove('hidden');
        this.warningText.textContent = `Warning! You haven't studied for ${3 - daysLeft} days. Study now or your progress will reset in ${daysLeft} day(s)!`;
    }

    explode() {
        this.pause();
        this.explosionEffect.classList.remove('hidden');

        // Reset data
        this.data.currentStreak = 0;
        this.data.totalCrowns = 0;
        this.data.crownsToday = 0;
        this.data.lastStudyDate = new Date().toDateString();
        this.saveData();
        this.updateStats();

        this.reset();
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        this.timerText.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        const sessionNames = {
            focus: 'Focus Time',
            short: 'Short Break',
            long: 'Long Break'
        };
        this.sessionType.textContent = sessionNames[this.currentSession];
    }

    updateProgress() {
        const progress = ((this.totalTime - this.timeLeft) / this.totalTime) * 100;
        this.progressFill.style.width = `${progress}%`;
    }

    updateStats() {
        this.crownsToday.textContent = this.data.crownsToday;
        this.currentStreak.textContent = this.data.currentStreak;
        this.totalCrowns.textContent = this.data.totalCrowns;
    }

    updateAlienState() {
        this.alienCharacter.classList.remove('sleeping', 'waiting');

        if (this.currentSession === 'focus') {
            if (this.isRunning) {
                this.alienStatus.textContent = "Studying with you! 📚";
            } else {
                this.alienStatus.textContent = "Ready to study!";
            }
        } else if (this.currentSession === 'short') {
            this.alienCharacter.classList.add('waiting');
            this.alienStatus.textContent = "Waiting for you... ☕";
        } else if (this.currentSession === 'long') {
            this.alienCharacter.classList.add('sleeping');
            this.alienStatus.textContent = "Zzz... sleeping 😴";
        }
    }

    saveData() {
        localStorage.setItem('pomodoroData', JSON.stringify(this.data));
    }
}

// Initialize timer when page loads
document.addEventListener('DOMContentLoaded', () => {
    new PomodoroTimer();
});
