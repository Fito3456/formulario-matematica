const quizLength = 55;

let questions = [];
let selected = [];
let current = 0;
let timerInterval = null;
let remainingSeconds = 0;

const dom = {
  startBtn: document.getElementById('startBtn'),
  restartBtn: document.getElementById('restartBtn'),
  timeMinutes: document.getElementById('timeMinutes'),
  statusBar: document.getElementById('statusBar'),
  quizArea: document.getElementById('quizArea'),
  questionBox: document.getElementById('questionBox'),
  optionsList: document.getElementById('optionsList'),
  prevBtn: document.getElementById('prevBtn'),
  nextBtn: document.getElementById('nextBtn'),
  finishBtn: document.getElementById('finishBtn'),
  currentIndex: document.getElementById('currentIndex'),
  totalQuestions: document.getElementById('totalQuestions'),
  timer: document.getElementById('timer'),
  liveScore: document.getElementById('liveScore'),
  resultArea: document.getElementById('resultArea'),
  finalScore: document.getElementById('finalScore'),
  maxScore: document.getElementById('maxScore'),
  percentage: document.getElementById('percentage'),
  answersReview: document.getElementById('answersReview'),
};

async function loadQuestions(){
  try {
    const res = await fetch('questions.json');
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if(!Array.isArray(data)) throw new Error('questions.json no contiene un array');
    return data.slice(0, quizLength);
  } catch (err) {
    console.error('Error cargando preguntas:', err);
    return [];
  }
}

function formatTime(sec){
  const h = String(Math.floor(sec/3600)).padStart(2,'0');
  const m = String(Math.floor((sec%3600)/60)).padStart(2,'0');
  const s = String(sec%60).padStart(2,'0');
  return `${h}:${m}:${s}`;
}

function updateLiveScore(){
  let score = 0;
  for(let i=0;i<selected.length;i++){
    if(selected[i] == null) continue;
    if(questions[i] && questions[i].correct === selected[i]) score++;
  }
  dom.liveScore.textContent = String(score);
}

function renderQuestion(i){
  const q = questions[i];
  if(!q) return;
  dom.currentIndex.textContent = String(i+1);
  dom.questionBox.textContent = q.question;
  dom.optionsList.innerHTML = '';
  q.options.forEach((opt, idx)=>{
    const li = document.createElement('li');
    li.textContent = opt;
    li.tabIndex = 0;
    if(selected[i] === idx) li.classList.add('selected');
    li.addEventListener('click', ()=> {
      selected[i] = idx;
      Array.from(dom.optionsList.children).forEach(c=>c.classList.remove('selected'));
      li.classList.add('selected');
      updateLiveScore();
    });
    li.addEventListener('keydown', (e) => {
      if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); li.click(); }
    });
    dom.optionsList.appendChild(li);
  });
}

function gotoQuestion(i){
  if(i<0 || i>=questions.length) return;
  current = i;
  renderQuestion(current);
}

function startTimer(minutes){
  clearInterval(timerInterval);
  remainingSeconds = Math.max(0, Math.floor(Number(minutes) || 0) * 60);
  dom.timer.textContent = formatTime(remainingSeconds);
  timerInterval = setInterval(()=>{
    remainingSeconds--;
    dom.timer.textContent = formatTime(remainingSeconds);
    if(remainingSeconds<=0){
      clearInterval(timerInterval);
      finishQuiz();
    }
  },1000);
}

function finishQuiz(){
  clearInterval(timerInterval);
  dom.quizArea.classList.add('hidden');
  dom.statusBar.classList.add('hidden');
  dom.resultArea.classList.remove('hidden');
  dom.restartBtn.classList.remove('hidden');

  let score = 0;
  questions.forEach((q, idx)=>{
    if(selected[idx] != null && selected[idx] === q.correct) score++;
  });
  dom.finalScore.textContent = String(score);
  dom.maxScore.textContent = String(questions.length);
  dom.percentage.textContent = `${((score/questions.length)*100).toFixed(1)}%`;

  dom.answersReview.innerHTML = '';
  questions.forEach((q, idx)=>{
    const div = document.createElement('div');
    div.className = 'review';
    const user = selected[idx];
    const correct = q.correct;
    div.innerHTML = `<strong>Q${idx+1}.</strong> ${q.question} <br>
      Tu respuesta: ${user==null ? 'sin responder' : q.options[user]} ${user==null?'':(user===correct?'<span style="color:green">✔</span>':'<span style="color:red">✖</span>')}
      <br>Respuesta correcta: <em>${q.options[correct]}</em>
      <hr>`;
    dom.answersReview.appendChild(div);
  });
}

async function init(){
  questions = await loadQuestions();
  if(questions.length === 0){
    alert('No hay preguntas en questions.json o hubo un error al cargarlas.');
    return;
  }
  selected = Array(questions.length).fill(null);
  dom.totalQuestions.textContent = String(questions.length);
  dom.liveScore.textContent = '0';
  dom.currentIndex.textContent = '0';
  dom.resultArea.classList.add('hidden');
  dom.restartBtn.classList.add('hidden');

  dom.startBtn.addEventListener('click', ()=>{
    const minutes = parseInt(dom.timeMinutes.value,10) || 90;
    dom.statusBar.classList.remove('hidden');
    dom.quizArea.classList.remove('hidden');
    dom.startBtn.classList.add('hidden');
    gotoQuestion(0);
    startTimer(minutes);
  });

  dom.prevBtn.addEventListener('click', ()=> gotoQuestion(current-1));
  dom.nextBtn.addEventListener('click', ()=> gotoQuestion(current+1));
  dom.finishBtn.addEventListener('click', ()=> {
    if(confirm('¿Terminar el ensayo ahora y ver resultado?')) finishQuiz();
  });

  dom.restartBtn.addEventListener('click', ()=> location.reload());
}

// iniciar el quiz
init();

