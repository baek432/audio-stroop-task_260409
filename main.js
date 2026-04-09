const COLORS = [
    {
        id: 'black',
        name: '검정',
        hex: '#000000',
        key: 'a',
        imgText: '버튼사진/텍스트/약병_검정_글자.svg',
        imgColor: '버튼사진/텍스트/약병_검정.svg'
    },
    {
        id: 'yellow',
        name: '노랑',
        hex: '#F0E442',
        key: 'g',
        imgText: '버튼사진/텍스트/약병_노랑_글자.svg',
        imgColor: '버튼사진/텍스트/약병_노랑.svg'
    },
    {
        id: 'blue',
        name: '파랑',
        hex: '#0072B2',
        key: 's',
        imgText: '버튼사진/텍스트/약병_파랑_글자.svg',
        imgColor: '버튼사진/텍스트/약병_파랑.svg'
    },
    {
        id: 'red',
        name: '빨강',
        hex: '#C00000',
        key: 'd',
        imgText: '버튼사진/텍스트/약병_빨강_글자.svg',
        imgColor: '버튼사진/텍스트/약병_빨강.svg'
    },
    {
        id: 'green',
        name: '초록',
        hex: '#009E73',
        key: 'f',
        imgText: '버튼사진/텍스트/약병_초록_글자.svg',
        imgColor: '버튼사진/텍스트/약병_초록.svg'
    }
];

const CONFIG = {
    BLOCKS: [
        {
            id: 'COLOR_NO_AUDIO',
            icon: '🔇',
            title: '색상 반응 (음성 없음)',
            desc: '글자의 색상을 보고 알맞은 약병을 선택하세요.'
        },
        {
            id: 'COLOR_WITH_AUDIO',
            icon: '🔊',
            title: '색상 반응 (음성 포함)',
            desc: '들리는 소리에 현혹되지 말고, 글자의 색상을 보고 알맞은 약병을 선택하세요.'
        }
    ],
    SOA: -100, 
    TRIAL_DURATION_MS: 2500,
    FEEDBACK_MS: 500,
    AUDIO_LEVELS: [
        { id: 1, label: "5 : 3 : 1", desc: "일치 35 / 불일치 21 / 강한 불일치 7", counts: [35, 7, 7, 7, 7] },
        { id: 2, label: "3 : 3 : 3", desc: "일치 21 / 불일치 21 / 강한 불일치 21", counts: [21, 7, 7, 7, 21] },
        { id: 3, label: "1 : 3 : 5", desc: "일치 7 / 불일치 21 / 강한 불일치 35", counts: [7, 7, 7, 7, 35] }
    ],
    AUDIO_COUNTS_18: [
        [10, 2, 2, 2, 2],
        [6, 2, 2, 2, 6],
        [2, 2, 2, 2, 10]
    ]
};

// --- Helper Functions ---
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function generateTrials(colorCount, visualRatio, totalCount) {
    const activeColors = COLORS.slice(0, colorCount);
    let trials = [];
    
    const visualCongruentCount = Math.round(totalCount * visualRatio);
    const visualIncongruentCount = totalCount - visualCongruentCount;

    const pickOther = (forbiddenIndices) => {
        let idx;
        do {
            idx = Math.floor(Math.random() * activeColors.length);
        } while (forbiddenIndices.includes(idx));
        return idx;
    };

    for (let i = 0; i < visualCongruentCount; i++) {
        const cIdx = Math.floor(Math.random() * activeColors.length);
        trials.push({
            text: activeColors[cIdx].name,
            color: activeColors[cIdx].hex,
            audioText: null,
            targetKey: activeColors[cIdx].key,
            type: 'congruent'
        });
    }

    for (let i = 0; i < visualIncongruentCount; i++) {
        const cIdx = Math.floor(Math.random() * activeColors.length);
        const wIdx = pickOther([cIdx]);
        trials.push({
            text: activeColors[wIdx].name,
            color: activeColors[cIdx].hex,
            audioText: null,
            targetKey: activeColors[cIdx].key,
            type: 'incongruent'
        });
    }

    return shuffleArray(trials);
}

function generateFixedAudioTrials(counts, colorCount) {
    const activeColors = COLORS.slice(0, colorCount);
    let trials = [];

    const pickOther = (forbiddenIndices) => {
        let idx;
        do {
            idx = Math.floor(Math.random() * activeColors.length);
        } while (forbiddenIndices.includes(idx));
        return idx;
    };

    // Index 0: Congruent (Word = Color, Audio = Color)
    for (let i = 0; i < counts[0]; i++) {
        const cIdx = Math.floor(Math.random() * activeColors.length);
        trials.push({
            text: activeColors[cIdx].name, color: activeColors[cIdx].hex,
            audioText: activeColors[cIdx].name, targetKey: activeColors[cIdx].key, type: 'con_triple'
        });
    }
    // Index 1: Incongruent 1 (Word != Color, Audio = Color)
    for (let i = 0; i < counts[1]; i++) {
        const cIdx = Math.floor(Math.random() * activeColors.length);
        const wIdx = pickOther([cIdx]);
        trials.push({
            text: activeColors[wIdx].name, color: activeColors[cIdx].hex,
            audioText: activeColors[cIdx].name, targetKey: activeColors[cIdx].key, type: 'inc_visual'
        });
    }
    // Index 2: Incongruent 2 (Word = Color, Audio != Color)
    for (let i = 0; i < counts[2]; i++) {
        const cIdx = Math.floor(Math.random() * activeColors.length);
        const aIdx = pickOther([cIdx]);
        trials.push({
            text: activeColors[cIdx].name, color: activeColors[cIdx].hex,
            audioText: activeColors[aIdx].name, targetKey: activeColors[cIdx].key, type: 'inc_audio'
        });
    }
    // Index 3: Incongruent 3 Case A (Word != Color, Audio = Word)
    for (let i = 0; i < counts[3]; i++) {
        const cIdx = Math.floor(Math.random() * activeColors.length);
        const wIdx = pickOther([cIdx]);
        trials.push({
            text: activeColors[wIdx].name, color: activeColors[cIdx].hex,
            audioText: activeColors[wIdx].name, targetKey: activeColors[cIdx].key, type: 'inc_word_audio'
        });
    }
    // Index 4: Incongruent 3 Case B (Word != Color, Audio != Color, Audio != Word)
    for (let i = 0; i < counts[4]; i++) {
        const cIdx = Math.floor(Math.random() * activeColors.length);
        const wIdx = pickOther([cIdx]);
        const aIdx = pickOther([cIdx, wIdx]);
        trials.push({
            text: activeColors[wIdx].name, color: activeColors[cIdx].hex,
            audioText: activeColors[aIdx].name, targetKey: activeColors[cIdx].key, type: 'inc_triple'
        });
    }

    return shuffleArray(trials);
}

// --- Audio System ---
class AudioSystem {
    constructor() {
        this.synth = window.speechSynthesis;
        this.voice = null;
        this.init();
    }
    init() {
        const loadVoices = () => {
            const voices = this.synth.getVoices();
            this.voice = voices.find(v => v.lang === 'ko-KR' || v.lang.includes('ko')) || voices[0];
        };
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = loadVoices;
        }
        loadVoices();
    }
    speak(text) {
        if (!this.synth || !text) return;
        this.synth.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = this.voice;
        utterance.rate = 1.2;
        this.synth.speak(utterance);
    }
}
const audioSystem = new AudioSystem();

// --- Tutorial Data ---
const TUTORIAL_STEPS_STANDARD = [
    {
        title: "인지 기능 훈련 안내",
        desc: "튜토리얼을 통해 훈련 방법을 배웁니다.",
        buttonText: "시작하기"
    },
    {
        title: "목표: 글자의 '색상'",
        desc: "글자의 의미가 아니라 실제 <span class='tutorial-highlight'>'글자의 색상'</span>을 보고 약병을 선택하세요.",
        buttonText: "다음"
    },
    {
        title: "",
        desc: "글자의 <span class='tutorial-highlight'>색상</span>에 해당하는 약병을 클릭하세요.",
        stimulus: { text: "노랑", color: "#F0E442" }, 
        requiredKey: 'g',
        visibleIndices: [0, 1], 
        buttonText: "직접 해보기"
    },
    {
        title: "함정 조심!",
        desc: "글자의 의미와 색상이 다를 때도 <span class='tutorial-highlight'>색상</span>을 골라야 합니다.",
        stimulus: { text: "검정", color: "#F0E442" },
        requiredKey: 'g',
        visibleIndices: [0, 1],
        buttonText: "함정 극복하기"
    },
    {
        title: "준비 완료",
        desc: "이제 실제 훈련을 시작할 수 있습니다.",
        buttonText: "메인 화면으로"
    }
];

const TUTORIAL_STEPS_AUDIO = [
    {
        title: "음성 자극 안내",
        desc: "음성 포함 버전에서는 글자의 색상과 함께 <span class='tutorial-highlight'>목소리</span>가 들립니다.",
        buttonText: "시작하기"
    },
    {
        title: "",
        desc: "소리에 현혹되지 말고 글자의 <span class='tutorial-highlight'>색상</span>을 선택하세요.",
        stimulus: { text: "노랑", color: "#F0E442" },
        audioText: "노랑",
        requiredKey: 'g',
        visibleIndices: [0, 1],
        isAudioStep: true,
        buttonText: "직접 해보기"
    },
    {
        title: "",
        desc: "들리는 소리와 글자의 색상이 다를 때도 <span class='tutorial-highlight'>색상</span>에 집중하세요.",
        stimulus: { text: "파랑", color: "#0072B2" },
        audioText: "노랑",
        requiredKey: 's',
        visibleIndices: [0, 1, 2],
        isAudioStep: true,
        buttonText: "함정 극복하기"
    },
    {
        title: "참 잘하셨습니다!",
        desc: "오직 <span class='tutorial-highlight'>'글자의 색상'</span>에만 집중하는 것이 핵심입니다.",
        buttonText: "준비 완료"
    }
];

// --- Main App Logic ---
class StroopApp {
    constructor() {
        this.currentBlockIdx = 0;
        this.selectedButtonType = 'text'; 
        this.selectedColorCount = 4;
        this.selectedTrialCount = 60;
        this.selectedRatio = 0.75;
        this.selectedAudioLevelIdx = 0;
        this.trials = [];
        this.currentTrialIdx = 0;
        this.currentTutorialStep = 0;
        this.tutorialWithAudio = false;
        this.state = 'LANDING_PAGE'; 
        this.results = [];
        this.startTime = 0;
        this.canRespond = false;
        this.countdownValue = 3;
        this.score = 0;
        this.isPaused = false;
        this.pauseDuration = 0; // Total time spent paused for current trial/countdown

        this.el = {
            content: document.getElementById('screen-content')
        };
        window.app = this;
        this.init();
    }
    init() {
        this.render();
    }
    setState(newState) {
        this.state = newState;
        this.render();
    }
    render() {
        this.el.content.innerHTML = '';
        const container = document.createElement('div');
        container.className = (this.state === 'TASK' || this.state === 'TUTORIAL' || this.state === 'COUNTDOWN') ? 'instant' : 'fade-in';

        switch (this.state) {
            case 'LANDING_PAGE':
                container.innerHTML = `
                    <div class="tutorial-scene">
                        <div class="icon" style="font-size: 5rem; margin-bottom: 1rem;">🧠</div>
                        <h1>Visual Audio Stroop Task</h1>
                        <p class="description">인지 유연성 및 억제 통제력을 평가하고 훈련합니다.<br>최대한 빠르고 정확하게 색상을 선택하세요.</p>
                        <div style="display: flex; gap: 1rem; margin-top: 2rem;">
                            <button class="primary" id="btn-start-config">훈련 시작</button>
                            <button class="primary" style="background: #475569;" id="btn-tutorial-menu">튜토리얼</button>
                        </div>
                    </div>
                `;
                setTimeout(() => {
                    document.getElementById('btn-start-config').onclick = () => this.setState('AUDIO_MENU');
                    document.getElementById('btn-tutorial-menu').onclick = () => {
                        container.innerHTML = `
                            <h1>튜토리얼 유형 선택</h1>
                            <div class="menu-grid">
                                <div class="menu-card" id="tut-standard">
                                    <div class="icon">🔇</div>
                                    <h3>일반 버전</h3>
                                </div>
                                <div class="menu-card" id="tut-audio">
                                    <div class="icon">🔊</div>
                                    <h3>음성 포함 버전</h3>
                                </div>
                            </div>
                            <button class="primary" style="margin-top: 2rem; background: #475569;" id="btn-tut-back">뒤로 가기</button>
                        `;
                        document.getElementById('tut-standard').onclick = () => { this.tutorialWithAudio = false; this.currentTutorialStep = 0; this.setState('TUTORIAL'); };
                        document.getElementById('tut-audio').onclick = () => { this.tutorialWithAudio = true; this.currentTutorialStep = 0; this.setState('TUTORIAL'); };
                        document.getElementById('btn-tut-back').onclick = () => this.setState('LANDING_PAGE');
                    };
                }, 0);
                break;

            case 'TUTORIAL':
                const steps = this.tutorialWithAudio ? TUTORIAL_STEPS_AUDIO : TUTORIAL_STEPS_STANDARD;
                const step = steps[this.currentTutorialStep];
                const isPractice = !!step.stimulus;
                container.innerHTML = `
                    <div class="tutorial-scene">
                        <div class="tutorial-step-indicator">STEP ${this.currentTutorialStep + 1} / ${steps.length}</div>
                        <h2 style="margin-bottom: 0.5rem; height: 1.2em;">${step.title || ''}</h2>
                        <p class="tutorial-description">${step.desc}</p>
                        <div class="word-card tutorial-word" style="visibility: ${isPractice ? 'visible' : 'hidden'}; min-height: 180px;">
                            ${isPractice ? `<div class="word-display" style="color: ${step.stimulus.color};">${step.stimulus.text}</div>` : ''}
                        </div>
                        <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                            ${this.currentTutorialStep > 0 ? `<button class="primary" style="background: #475569;" id="btn-tut-prev">이전</button>` : ''}
                            ${!isPractice ? `<button class="primary" id="btn-tut-next">${step.buttonText}</button>` : ''}
                        </div>
                        ${isPractice ? `
                            <div class="response-buttons" style="margin-top: 2rem;">
                                ${COLORS.filter((_, i) => !step.visibleIndices || step.visibleIndices.includes(i)).map(c => `
                                    <div class="color-btn-wrapper" data-ans-key="${c.key}"><img src="${c.imgColor}" class="color-btn-img"></div>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                `;
                setTimeout(() => {
                    if (document.getElementById('btn-tut-next')) document.getElementById('btn-tut-next').onclick = () => {
                        this.currentTutorialStep++;
                        const s = this.tutorialWithAudio ? TUTORIAL_STEPS_AUDIO : TUTORIAL_STEPS_STANDARD;
                        if (this.currentTutorialStep >= s.length) this.setState('LANDING_PAGE');
                        else this.render();
                    };
                    if (document.getElementById('btn-tut-prev')) document.getElementById('btn-tut-prev').onclick = () => {
                        this.currentTutorialStep--;
                        this.render();
                    };
                    if (isPractice) {
                        this.canRespond = true;
                        if (step.isAudioStep) audioSystem.speak(step.audioText);
                        document.querySelectorAll('.color-btn-wrapper').forEach(btn => {
                            btn.onclick = () => {
                                if (btn.dataset.ansKey === step.requiredKey) {
                                    this.currentTutorialStep++;
                                    this.setState('TUTORIAL_SUCCESS');
                                } else {
                                    this.setState('TUTORIAL_ERROR');
                                }
                            };
                        });
                    }
                }, 0);
                break;

            case 'TUTORIAL_SUCCESS':
                container.innerHTML = `
                    <div class="tutorial-error-scene" style="background: radial-gradient(circle at center, #0F2A1A 0%, #05070A 100%);">
                        <h1 style="color:var(--success);">잘하셨어요!</h1>
                        <div class="error-feedback-container">
                            <div class="ring"></div>
                        </div>
                        <h2 style="color:white; margin-top: 1rem;">성공입니다. 계속 진행해 보세요!</h2>
                    </div>
                `;
                setTimeout(() => {
                    const steps = this.tutorialWithAudio ? TUTORIAL_STEPS_AUDIO : TUTORIAL_STEPS_STANDARD;
                    if (this.currentTutorialStep >= steps.length) this.setState('LANDING_PAGE');
                    else this.setState('TUTORIAL');
                }, 1500);
                break;

            case 'TUTORIAL_ERROR':
                const errSteps = this.tutorialWithAudio ? TUTORIAL_STEPS_AUDIO : TUTORIAL_STEPS_STANDARD;
                const errStep = errSteps[this.currentTutorialStep];
                const correctColorObj = COLORS.find(c => c.key === errStep.requiredKey);

                container.innerHTML = `
                    <div class="tutorial-error-scene">
                        <div class="error-pill">오답 안내</div>
                        <h1>다시 한 번 해볼까요?</h1>
                        <p class="error-instruction">제시된 글자의 <span class="highlight-yellow">색상</span>과 일치하는 버튼을 찾아 눌러주세요.</p>
                        
                        <div class="comparison-grid">
                            <!-- Stimulus Box -->
                            <div class="stim-box">
                                <div class="word-display" style="color: ${errStep.stimulus.color}; font-size: 8rem; line-height: 1;">
                                    ${errStep.stimulus.text}
                                </div>
                                <div class="audio-badge">🔊</div>
                            </div>

                            <!-- Answer Box -->
                            <div class="ans-box">
                                <h3>정답: ${correctColorObj.name}</h3>
                                <div class="ans-preview-bottle">
                                    <img src="${correctColorObj.imgColor}">
                                </div>
                            </div>
                        </div>

                        <button class="btn-retry-large" id="btn-tut-retry">다시 시도</button>
                    </div>
                `;
                setTimeout(() => {
                    document.getElementById('btn-tut-retry').onclick = () => this.setState('TUTORIAL');
                }, 0);
                break;

            case 'AUDIO_MENU':
                container.innerHTML = `
                    <h1>1. 훈련 모드 선택</h1>
                    <div class="menu-grid">
                        ${CONFIG.BLOCKS.map((block, idx) => `
                            <div class="menu-card" data-idx="${idx}">
                                <div class="icon">${block.icon}</div>
                                <h3>${block.title}</h3>
                                <p>${block.desc}</p>
                            </div>
                        `).join('')}
                    </div>
                    <button class="primary" style="margin-top: 2rem; background: #475569;" id="btn-back">뒤로 가기</button>
                `;
                setTimeout(() => {
                    document.querySelectorAll('.menu-card').forEach(card => card.onclick = () => {
                        this.currentBlockIdx = parseInt(card.dataset.idx);
                        this.setState('BUTTON_MENU');
                    });
                    document.getElementById('btn-back').onclick = () => this.setState('LANDING_PAGE');
                }, 0);
                break;

            case 'BUTTON_MENU':
                container.innerHTML = `
                    <h1>2. 버튼 유형 선택</h1>
                    <div class="menu-grid">
                        <div class="menu-card" data-type="text">
                            <div class="icon">🔤</div>
                            <h3>텍스트형 버튼</h3>
                            <p>글자가 적힌 약병입니다.</p>
                        </div>
                        <div class="menu-card" data-type="color">
                            <div class="icon">🎨</div>
                            <h3>색상형 버튼</h3>
                            <p>색깔만 있는 약병입니다.</p>
                        </div>
                    </div>
                    <button class="primary" style="margin-top: 2rem; background: #475569;" id="btn-back">뒤로 가기</button>
                `;
                setTimeout(() => {
                    document.querySelectorAll('.menu-card').forEach(card => card.onclick = () => {
                        this.selectedButtonType = card.dataset.type;
                        this.setState('COLOR_COUNT_MENU');
                    });
                    document.getElementById('btn-back').onclick = () => this.setState('AUDIO_MENU');
                }, 0);
                break;

            case 'COLOR_COUNT_MENU':
                const counts = (this.currentBlockIdx === 0) ? [2, 3, 4, 5] : [3, 4, 5];
                container.innerHTML = `
                    <h1>3. 색상 개수 선택</h1>
                    <div class="menu-grid" style="grid-template-columns: repeat(${counts.length}, 1fr);">
                        ${counts.map(count => `
                            <div class="menu-card" data-count="${count}">
                                <div class="icon">${count}</div>
                                <h3>색 ${count}개</h3>
                            </div>
                        `).join('')}
                    </div>
                    <button class="primary" style="margin-top: 2rem; background: #475569;" id="btn-back">뒤로 가기</button>
                `;
                setTimeout(() => {
                    document.querySelectorAll('.menu-card').forEach(card => card.onclick = () => {
                        this.selectedColorCount = parseInt(card.dataset.count);
                        if (CONFIG.BLOCKS[this.currentBlockIdx].id.includes('WITH_AUDIO')) this.setState('AUDIO_LEVEL_MENU');
                        else this.setState('RATIO_MENU');
                    });
                    document.getElementById('btn-back').onclick = () => this.setState('BUTTON_MENU');
                }, 0);
                break;

            case 'RATIO_MENU':
                container.innerHTML = `
                    <h1>4. 일치 비율 선택</h1>
                    <div class="menu-grid" style="grid-template-columns: 1fr;">
                        <div class="menu-card" data-ratio="0.75">
                            <div class="icon">🟠</div>
                            <h3>일치 75%</h3>
                            <p>표준 훈련용 비율입니다.</p>
                        </div>
                    </div>
                    <button class="primary" style="margin-top: 2rem; background: #475569;" id="btn-back">뒤로 가기</button>
                `;
                setTimeout(() => {
                    document.querySelectorAll('.menu-card').forEach(card => card.onclick = () => {
                        this.selectedRatio = parseFloat(card.dataset.ratio);
                        this.setState('TRIAL_COUNT_MENU');
                    });
                    document.getElementById('btn-back').onclick = () => this.setState('COLOR_COUNT_MENU');
                }, 0);
                break;

            case 'AUDIO_LEVEL_MENU':
                container.innerHTML = `
                    <h1>4. 훈련 단계 선택</h1>
                    <div class="menu-grid" style="grid-template-columns: repeat(3, 1fr);">
                        ${CONFIG.AUDIO_LEVELS.map((level, idx) => `
                            <div class="menu-card" data-idx="${idx}">
                                <div class="icon">📊</div>
                                <h3 style="font-size: 2rem; margin: 1rem 0;">${level.label}</h3>
                                <p style="font-size: 0.9rem; color: #94A3B8;">${level.desc}</p>
                            </div>
                        `).join('')}
                    </div>
                    <button class="primary" style="margin-top: 2rem; background: #475569;" id="btn-back">뒤로 가기</button>
                `;
                setTimeout(() => {
                    document.querySelectorAll('.menu-card').forEach(card => card.onclick = () => {
                        this.selectedAudioLevelIdx = parseInt(card.dataset.idx);
                        this.setState('AUDIO_TRIAL_COUNT_MENU');
                    });
                    document.getElementById('btn-back').onclick = () => this.setState('COLOR_COUNT_MENU');
                }, 0);
                break;

            case 'AUDIO_TRIAL_COUNT_MENU':
                container.innerHTML = `
                    <h1>5. 시행 횟수 선택</h1>
                    <div class="menu-grid" style="grid-template-columns: repeat(2, 1fr);">
                        ${[18, 63].map(count => `
                            <div class="menu-card" data-count="${count}">
                                <div class="icon">🔢</div>
                                <h3>${count}회</h3>
                                <p>${count === 18 ? '간편 훈련 모드' : '표준 훈련 모드'}</p>
                            </div>
                        `).join('')}
                    </div>
                    <button class="primary" style="margin-top: 2rem; background: #475569;" id="btn-back">뒤로 가기</button>
                `;
                setTimeout(() => {
                    document.querySelectorAll('.menu-card').forEach(card => card.onclick = () => {
                        this.selectedTrialCount = parseInt(card.dataset.count);
                        this.setState('INSTRUCTIONS');
                    });
                    document.getElementById('btn-back').onclick = () => this.setState('AUDIO_LEVEL_MENU');
                }, 0);
                break;

            case 'TRIAL_COUNT_MENU':
                container.innerHTML = `
                    <h1>5. 시행 횟수 선택</h1>
                    <div class="menu-grid" style="grid-template-columns: repeat(2, 1fr);">
                        ${[20, 64].map(count => `
                            <div class="menu-card" data-count="${count}">
                                <div class="icon">🔢</div>
                                <h3>${count}회</h3>
                            </div>
                        `).join('')}
                    </div>
                    <button class="primary" style="margin-top: 2rem; background: #475569;" id="btn-back">뒤로 가기</button>
                `;
                setTimeout(() => {
                    document.querySelectorAll('.menu-card').forEach(card => card.onclick = () => {
                        this.selectedTrialCount = parseInt(card.dataset.count);
                        this.setState('INSTRUCTIONS');
                    });
                    document.getElementById('btn-back').onclick = () => this.setState('RATIO_MENU');
                }, 0);
                break;

            case 'INSTRUCTIONS':
                const block = CONFIG.BLOCKS[this.currentBlockIdx];
                container.innerHTML = `
                    <h1>훈련 안내</h1>
                    <div class="instruction-box">
                        <p class="description">${block.desc}</p>
                        <p class="description highlight">아래 버튼을 클릭하여 최대한 빠르고 정확하게 색상을 선택하세요.</p>
                    </div>
                    <div class="response-buttons preview">
                        ${COLORS.slice(0, this.selectedColorCount).map(c => `
                            <div class="color-btn-wrapper">
                                <img src="${this.selectedButtonType === 'text' ? c.imgText : c.imgColor}" class="color-btn-img">
                            </div>
                        `).join('')}
                    </div>
                    <button class="primary" id="btn-begin">시작하기</button>
                    <button class="primary" style="margin-top: 1rem; background: #475569;" id="btn-back">뒤로 가기</button>
                `;
                setTimeout(() => {
                    document.getElementById('btn-begin').onclick = () => this.startBlock();
                    document.getElementById('btn-back').onclick = () => {
                        if (CONFIG.BLOCKS[this.currentBlockIdx].id.includes('WITH_AUDIO')) this.setState('AUDIO_LEVEL_MENU');
                        else this.setState('TRIAL_COUNT_MENU');
                    };
                }, 0);
                break;

            case 'COUNTDOWN':
                container.innerHTML = `
                    ${this.getTopBarHtml()}
                    <div class="stimulus-container">
                        <div class="countdown-overlay">
                            <div class="countdown-number">${this.countdownValue}</div>
                        </div>
                    </div>
                `;
                setTimeout(() => {
                    const pb = document.querySelector('.pause-btn');
                    if (pb) pb.onclick = () => this.togglePause();
                }, 0);
                break;

            case 'TASK':
                const trial = this.trials[this.currentTrialIdx];
                const taskColors = COLORS.slice(0, this.selectedColorCount);
                container.innerHTML = `
                    ${this.getTopBarHtml()}
                    <div class="stimulus-container">
                        <div class="audio-icon" id="audio-icon">🔊</div>
                        <div class="word-card">
                            <div class="word-display" id="word-display" style="color: transparent;">${trial.text}</div>
                        </div>
                        <div class="response-buttons" id="task-buttons">
                            ${taskColors.map(c => `
                                <div class="color-btn-wrapper" data-ans-key="${c.key}">
                                    <img src="${this.selectedButtonType === 'text' ? c.imgText : c.imgColor}" class="color-btn-img">
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
                setTimeout(() => {
                    const pb = document.querySelector('.pause-btn');
                    if (pb) pb.onclick = () => this.togglePause();
                    document.querySelectorAll('.color-btn-wrapper').forEach(btn => btn.onclick = () => {
                        if (this.canRespond && !this.isPaused) this.handleResponse(btn.dataset.ansKey);
                    });
                }, 0);
                break;

            case 'FEEDBACK':
                const lastResult = this.results[this.results.length - 1];
                container.innerHTML = `
                    <div class="stimulus-container">
                        <div class="feedback ${lastResult.correct ? 'good' : 'wrong'}">
                            ${lastResult.correct ? '<div class="ring"></div>' : '<div class="cross"></div>'}
                        </div>
                    </div>
                `;
                break;

            case 'RESULTS':
                const correctCount = this.results.filter(r => r.correct).length;
                const validResults = this.results.filter(r => r.correct && r.rt > 0);
                const avgRt = validResults.length > 0 ? Math.floor(validResults.reduce((acc, r) => acc + r.rt, 0) / validResults.length) : 0;
                container.innerHTML = `
                    <h1>훈련 결과</h1>
                    <div class="description">${CONFIG.BLOCKS[this.currentBlockIdx].title}</div>
                    <div class="description" style="text-align: left; margin: 2rem auto; width: fit-content; line-height: 2;">
                        • 정확도: ${Math.round((correctCount / this.trials.length) * 100)}% (${correctCount}/${this.trials.length})<br>
                        • 평균 속도: ${avgRt}ms<br>
                        • 최종 점수: ${this.score}점
                    </div>
                    <button class="primary" id="btn-restart">메인으로 돌아가기</button>
                `;
                setTimeout(() => document.getElementById('btn-restart').onclick = () => this.setState('LANDING_PAGE'), 0);
                break;
        }

        this.el.content.appendChild(container);
        if (this.state === 'TASK') this.runTrial();
    }

    getTopBarHtml() {
        return `
            <div class="task-top-bar">
                <div class="progress-container">
                    <div id="trial-progress-fill" class="progress-fill" style="width: 100%"></div>
                </div>
                <div class="trial-info-box">${this.currentTrialIdx + 1} / ${this.trials.length}</div>
                <div class="score-info-box">${this.score}</div>
                <div class="pause-btn">
                    <div class="pause-icon"></div>
                </div>
            </div>
        `;
    }

    startBlock() {
        const blockId = CONFIG.BLOCKS[this.currentBlockIdx].id;
        if (blockId.includes('WITH_AUDIO')) {
            let counts;
            if (this.selectedTrialCount === 18) {
                counts = CONFIG.AUDIO_COUNTS_18[this.selectedAudioLevelIdx];
            } else {
                counts = CONFIG.AUDIO_LEVELS[this.selectedAudioLevelIdx].counts;
            }
            this.trials = generateFixedAudioTrials(counts, this.selectedColorCount);
        } else {
            this.trials = generateTrials(this.selectedColorCount, this.selectedRatio, this.selectedTrialCount);
        }
        this.currentTrialIdx = 0;
        this.results = [];
        this.score = 0;
        this.countdownValue = 3;
        this.setState('COUNTDOWN');
        this.runCountdown();
    }

    runCountdown() {
        this.countdownTimer = setInterval(() => {
            if (this.isPaused) return;
            this.countdownValue--;
            if (this.countdownValue <= 0) {
                clearInterval(this.countdownTimer);
                this.setState('TASK');
            } else {
                this.render();
            }
        }, 1000);
    }

    async runTrial() {
        const trial = this.trials[this.currentTrialIdx];
        const audioIcon = document.getElementById('audio-icon');
        const wordDisplay = document.getElementById('word-display');
        this.canRespond = false;
        
        if (audioIcon) audioIcon.classList.remove('active');
        if (wordDisplay) wordDisplay.style.color = 'transparent';

        if (trial.audioText) {
            audioSystem.speak(trial.audioText);
            if (audioIcon) audioIcon.classList.add('active');
            await new Promise(r => setTimeout(r, Math.abs(CONFIG.SOA)));
        }
        
        if (wordDisplay) wordDisplay.style.color = trial.color;
        this.startTime = performance.now();
        this.canRespond = true;

        this.startTimerAnimation();

        this.trialTimeout = setTimeout(() => {
            if (this.canRespond) this.recordResponse(null, false);
        }, CONFIG.TRIAL_DURATION_MS);
    }

    startTimerAnimation() {
        const fill = document.getElementById('trial-progress-fill');
        if (!fill) return;

        const animate = () => {
            if (this.state !== 'TASK' || !this.canRespond) return;
            if (this.isPaused) {
                requestAnimationFrame(animate);
                return;
            }
            const elapsed = performance.now() - this.startTime;
            const remaining = Math.max(0, CONFIG.TRIAL_DURATION_MS - elapsed);
            const percent = (remaining / CONFIG.TRIAL_DURATION_MS) * 100;
            fill.style.width = `${percent}%`;

            if (remaining > 0) {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }

    togglePause() {
        if (this.isPaused) {
            // Resume
            const pauseTime = performance.now() - this.pauseLastStartTime;
            this.startTime += pauseTime; // Shift start time forward by how long we were paused
            this.isPaused = false;
            this.hidePauseOverlay();
            
            if (this.state === 'TASK' && this.canRespond) {
                 const elapsed = performance.now() - this.startTime;
                 const remaining = CONFIG.TRIAL_DURATION_MS - elapsed;
                 this.trialTimeout = setTimeout(() => {
                     if (this.canRespond) this.recordResponse(null, false);
                 }, remaining);
            }
        } else {
            // Pause
            this.isPaused = true;
            this.pauseLastStartTime = performance.now();
            clearTimeout(this.trialTimeout);
            this.showPauseOverlay();
        }
    }

    showPauseOverlay() {
        const overlay = document.createElement('div');
        overlay.id = 'pause-overlay';
        overlay.className = 'pause-overlay';
        overlay.innerHTML = `
            <div class="pause-menu">
                <h2>일시 정지</h2>
                <div class="pause-btn-group">
                    <button class="primary" id="btn-resume">계속하기</button>
                    <button class="primary" style="background: #475569;" id="btn-show-desc">과제 설명</button>
                    <div id="pause-desc" class="description-box">
                        ${CONFIG.BLOCKS[this.currentBlockIdx].desc}
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
        document.getElementById('btn-resume').onclick = () => this.togglePause();
        document.getElementById('btn-show-desc').onclick = () => {
            document.getElementById('pause-desc').classList.toggle('active');
        };
    }

    hidePauseOverlay() {
        const overlay = document.getElementById('pause-overlay');
        if (overlay) overlay.remove();
    }

    handleResponse(key) {
        if (!this.canRespond) return;
        this.canRespond = false;
        clearTimeout(this.trialTimeout);
        const trial = this.trials[this.currentTrialIdx];
        const rt = performance.now() - this.startTime;
        const correct = (key === trial.targetKey);
        this.recordResponse(key, correct, rt);
    }

    recordResponse(key, correct, rt = 0) {
        if (correct) this.score += 10;
        this.results.push({ correct, rt });
        this.setState('FEEDBACK');
        setTimeout(() => this.nextTrial(), CONFIG.FEEDBACK_MS);
    }

    nextTrial() {
        this.currentTrialIdx++;
        if (this.currentTrialIdx < this.trials.length) this.setState('TASK');
        else this.setState('RESULTS');
    }
}

window.addEventListener('DOMContentLoaded', () => new StroopApp());
