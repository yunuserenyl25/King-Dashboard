// 1. DİNAMİK SAAT VE TARİH
function updateClock() {
    const clockEl = document.getElementById('clock');
    const greetingEl = document.getElementById('greeting');
    const dateEl = document.getElementById('date');

    if (!clockEl) return;

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    clockEl.textContent = `${hours}:${minutes}:${seconds}`;

    if (greetingEl) {
        const h = now.getHours();
        if (h < 6) greetingEl.textContent = "İyi Geceler!";
        else if (h < 12) greetingEl.textContent = "Günaydın!";
        else if (h < 18) greetingEl.textContent = "İyi Günler!";
        else greetingEl.textContent = "İyi Akşamlar!";
    }

    if (dateEl) {
        const options = { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' };
        dateEl.textContent = now.toLocaleDateString('tr-TR', options);
    }
}
setInterval(updateClock, 1000);
updateClock();

// 2. ANLIK CANLI PİYASA & KRİPTO VERİLERİ (API)
async function fetchMarketData() {
    // Kripto Para Verisi (Bitcoin & Ethereum)
    try {
        const cryptoRes = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd');
        const cryptoData = await cryptoRes.json();
        
        if(cryptoData.bitcoin) {
            document.getElementById('btcVal').textContent = `$${cryptoData.bitcoin.usd.toLocaleString('en-US')}`;
        }
        if(cryptoData.ethereum) {
            document.getElementById('ethVal').textContent = `$${cryptoData.ethereum.usd.toLocaleString('en-US')}`;
        }
    } catch (err) {
        console.log("Kripto çekilemedi:", err);
    }

    // Döviz Verisi (Dolar & Euro / TRY)
    try {
        const fxRes = await fetch('https://open.er-api.com/v6/latest/USD');
        const fxData = await fxRes.json();
        
        if(fxData && fxData.rates && fxData.rates.TRY) {
            const usdTry = fxData.rates.TRY;
            const eurTry = usdTry / fxData.rates.EUR;
            document.getElementById('usdVal').textContent = `₺${usdTry.toFixed(2)}`;
            document.getElementById('eurVal').textContent = `₺${eurTry.toFixed(2)}`;
        }
    } catch (err) {
        console.log("Döviz çekilemedi:", err);
    }
}

// 3. ALIŞKANLIK TAKİBİ
function updateHabit() {
    const checkboxes = document.querySelectorAll('.habit-list input[type="checkbox"]');
    let checked = 0;
    checkboxes.forEach(cb => { if(cb.checked) checked++; });
    const progress = document.getElementById('habitProgress');
    if(progress) progress.style.width = ((checked / checkboxes.length) * 100) + '%';
}

// 4. POMODORO ZAMANLAYICI
let timerInterval = null;
let timeLeft = 25 * 60;

function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
            const secs = String(timeLeft % 60).padStart(2, '0');
            document.getElementById('timerDisplay').textContent = `${mins}:${secs}`;
        } else {
            clearInterval(timerInterval);
            timerInterval = null;
            alert('Fokus süresi bitti, mola zamanı!');
        }
    }, 1000);
}

function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timeLeft = 25 * 60;
    document.getElementById('timerDisplay').textContent = "25:00";
}

// 5. ODAK SESLERİ
const audioMap = {};
function playAudio(type) {
    if (!audioMap[type]) {
        let url = 'https://actions.google.com/sounds/v1/weather/rain_heavy.ogg';
        audioMap[type] = new Audio(url);
        audioMap[type].loop = true;
    }
    if (audioMap[type].paused) audioMap[type].play();
    else audioMap[type].pause();
}

// 6. YAPILACAKLAR (TODO)
let todos = JSON.parse(localStorage.getItem('yunus_todos_v3')) || [];

function renderTodos() {
    const todoList = document.getElementById('todoList');
    if (!todoList) return;
    todoList.innerHTML = '';
    todos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.style.cssText = "display:flex; justify-content:space-between; align-items:center; margin-top:8px; font-size:13px; background:rgba(255,255,255,0.05); padding:8px 10px; border-radius:8px;";
        li.innerHTML = `
            <span style="cursor:pointer; ${todo.completed ? 'text-decoration:line-through; opacity:0.5;' : ''}" onclick="toggleTodo(${index})">${todo.text}</span>
            <i class="fa-solid fa-trash" style="color:#f43f5e; cursor:pointer;" onclick="deleteTodo(${index})"></i>
        `;
        todoList.appendChild(li);
    });
}

function addTodo() {
    const input = document.getElementById('todoInput');
    if (input && input.value.trim() !== '') {
        todos.push({ text: input.value.trim(), completed: false });
        localStorage.setItem('yunus_todos_v3', JSON.stringify(todos));
        input.value = '';
        renderTodos();
    }
}

function toggleTodo(index) {
    todos[index].completed = !todos[index].completed;
    localStorage.setItem('yunus_todos_v3', JSON.stringify(todos));
    renderTodos();
}

function deleteTodo(index) {
    todos.splice(index, 1);
    localStorage.setItem('yunus_todos_v3', JSON.stringify(todos));
    renderTodos();
}

// 7. TEMA DEĞİŞTİRİCİ
function changeTheme(color) {
    document.body.style.background = color;
}

// SAYFA YÜKLENDİĞİNDE ÇALIŞACAKLAR
window.onload = () => {
    renderTodos();
    fetchMarketData();
    const savedNote = localStorage.getItem('yunus_note_v3');
    if (savedNote && document.getElementById('noteInput')) {
        document.getElementById('noteInput').value = savedNote;
    }
};
