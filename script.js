class MouseKeyboardSimulator {
    constructor() {
        this.isRunning = false;
        this.intervals = [];
        this.mouseTrail = [];
        this.currentPosition = { x: 0, y: 0 };
        this.targetPosition = { x: 0, y: 0 };
        this.typingIndex = 0;
        
        this.initializeElements();
        this.setupEventListeners();
        this.updateRangeValues();
    }

    initializeElements() {
        this.clicksPerMinuteSlider = document.getElementById('clicksPerMinute');
        this.mouseSpeedSlider = document.getElementById('mouseSpeed');
        this.typingSpeedSlider = document.getElementById('typingSpeed');
        this.textToTypeInput = document.getElementById('textToType');
        this.randomMovementCheckbox = document.getElementById('randomMovement');
        this.showTrailCheckbox = document.getElementById('showTrail');
        this.randomTextCheckbox = document.getElementById('randomText');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.status = document.getElementById('status');
    }

    setupEventListeners() {
        // Sliders
        this.clicksPerMinuteSlider.addEventListener('input', () => this.updateRangeValues());
        this.mouseSpeedSlider.addEventListener('input', () => this.updateRangeValues());
        this.typingSpeedSlider.addEventListener('input', () => this.updateRangeValues());

        // Buttons
        this.startBtn.addEventListener('click', () => this.startSimulation());
        this.stopBtn.addEventListener('click', () => this.stopSimulation());

        // Mouse movement
        document.addEventListener('mousemove', (e) => this.updateMousePosition(e));
    }

    updateRangeValues() {
        document.getElementById('clicksValue').textContent = this.clicksPerMinuteSlider.value;
        document.getElementById('speedValue').textContent = this.mouseSpeedSlider.value;
        document.getElementById('typingValue').textContent = this.typingSpeedSlider.value;
    }

    updateMousePosition(e) {
        this.currentPosition = { x: e.clientX, y: e.clientY };
    }

    startSimulation() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.updateStatus('running', 'Status: Executando');
        this.startBtn.disabled = true;
        this.stopBtn.disabled = false;

        // Iniciar simulação de cliques do mouse
        this.startMouseClicking();
        
        // Iniciar movimento do mouse
        this.startMouseMovement();
        
        // Iniciar digitação
        this.startTyping();
    }

    stopSimulation() {
        if (!this.isRunning) return;

        this.isRunning = false;
        this.updateStatus('stopped', 'Status: Parado');
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;

        // Parar todos os intervalos
        this.intervals.forEach(interval => clearInterval(interval));
        this.intervals = [];

        // Limpar rastro do mouse
        this.clearMouseTrail();
    }

    startMouseClicking() {
        const clicksPerMinute = parseInt(this.clicksPerMinuteSlider.value);
        const clickInterval = 60000 / clicksPerMinute; // Converter para milissegundos

        const clickIntervalId = setInterval(() => {
            if (!this.isRunning) return;
            this.simulateMouseClick();
        }, clickInterval);

        this.intervals.push(clickIntervalId);
    }

    simulateMouseClick() {
        // Criar evento de clique simulado
        const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window,
            clientX: this.currentPosition.x,
            clientY: this.currentPosition.y
        });

        // Disparar o evento no elemento sob o cursor
        const elementUnderCursor = document.elementFromPoint(this.currentPosition.x, this.currentPosition.y);
        if (elementUnderCursor) {
            elementUnderCursor.dispatchEvent(clickEvent);
        }

        // Mostrar feedback visual
        this.showClickFeedback();
    }

    showClickFeedback() {
        if (!this.showTrailCheckbox.checked) return;

        const trail = document.createElement('div');
        trail.className = 'mouse-trail active';
        trail.style.left = this.currentPosition.x - 5 + 'px';
        trail.style.top = this.currentPosition.y - 5 + 'px';
        document.body.appendChild(trail);

        this.mouseTrail.push(trail);

        // Remover o rastro após 1 segundo
        setTimeout(() => {
            if (trail.parentNode) {
                trail.parentNode.removeChild(trail);
            }
            const index = this.mouseTrail.indexOf(trail);
            if (index > -1) {
                this.mouseTrail.splice(index, 1);
            }
        }, 1000);
    }

    startMouseMovement() {
        const speed = parseInt(this.mouseSpeedSlider.value);
        const moveInterval = 1000 / speed; // Movimentos por segundo

        const moveIntervalId = setInterval(() => {
            if (!this.isRunning) return;
            this.moveMouse();
        }, moveInterval);

        this.intervals.push(moveIntervalId);
    }

    moveMouse() {
        if (this.randomMovementCheckbox.checked) {
            // Movimento aleatório
            const maxX = window.innerWidth - 100;
            const maxY = window.innerHeight - 100;
            
            this.targetPosition = {
                x: Math.random() * maxX + 50,
                y: Math.random() * maxY + 50
            };
        } else {
            // Movimento circular
            const time = Date.now() * 0.001;
            const radius = 100;
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            
            this.targetPosition = {
                x: centerX + Math.cos(time) * radius,
                y: centerY + Math.sin(time) * radius
            };
        }

        // Animar movimento suave
        this.animateMouseMovement();
    }

    animateMouseMovement() {
        const steps = 20;
        const stepX = (this.targetPosition.x - this.currentPosition.x) / steps;
        const stepY = (this.targetPosition.y - this.currentPosition.y) / steps;
        let currentStep = 0;

        const animate = () => {
            if (currentStep >= steps || !this.isRunning) return;

            this.currentPosition.x += stepX;
            this.currentPosition.y += stepY;

            // Simular movimento do cursor (visualmente)
            if (this.showTrailCheckbox.checked) {
                this.createMouseTrail();
            }

            currentStep++;
            requestAnimationFrame(animate);
        };

        animate();
    }

    createMouseTrail() {
        const trail = document.createElement('div');
        trail.className = 'mouse-trail';
        trail.style.left = this.currentPosition.x - 5 + 'px';
        trail.style.top = this.currentPosition.y - 5 + 'px';
        document.body.appendChild(trail);

        this.mouseTrail.push(trail);

        // Remover o rastro após 0.5 segundos
        setTimeout(() => {
            if (trail.parentNode) {
                trail.parentNode.removeChild(trail);
            }
            const index = this.mouseTrail.indexOf(trail);
            if (index > -1) {
                this.mouseTrail.splice(index, 1);
            }
        }, 500);
    }

    startTyping() {
        const wpm = parseInt(this.typingSpeedSlider.value);
        const cpm = wpm * 5; // Caracteres por minuto
        const typingInterval = 60000 / cpm; // Intervalo entre caracteres

        const typingIntervalId = setInterval(() => {
            if (!this.isRunning) return;
            this.simulateTyping();
        }, typingInterval);

        this.intervals.push(typingIntervalId);
    }

    simulateTyping() {
        let textToType = this.textToTypeInput.value;

        if (this.randomTextCheckbox.checked) {
            textToType = this.generateRandomText();
        }

        if (this.typingIndex >= textToType.length) {
            this.typingIndex = 0;
        }

        const char = textToType[this.typingIndex];
        this.typeCharacter(char);
        this.typingIndex++;
    }

    generateRandomText() {
        const texts = [
            "Olá! Este é um simulador de digitação automática.",
            "JavaScript é uma linguagem de programação incrível!",
            "Simulação de mouse e teclado em tempo real.",
            "Desenvolvido com HTML, CSS e JavaScript puro.",
            "Controle total sobre velocidade e comportamento.",
            "Perfeito para testes e demonstrações.",
            "Interface moderna e responsiva.",
            "Configurações personalizáveis e intuitivas."
        ];

        return texts[Math.floor(Math.random() * texts.length)];
    }

    typeCharacter(char) {
        // Simular digitação em um campo de texto ativo
        const activeElement = document.activeElement;
        
        if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
            // Se há um campo ativo, digitar nele
            const start = activeElement.selectionStart;
            const end = activeElement.selectionEnd;
            const value = activeElement.value;
            
            activeElement.value = value.substring(0, start) + char + value.substring(end);
            activeElement.selectionStart = activeElement.selectionEnd = start + 1;
            
            // Disparar evento de input
            activeElement.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
            // Se não há campo ativo, criar um campo temporário
            this.createTemporaryInput(char);
        }
    }

    createTemporaryInput(char) {
        // Criar um campo de texto temporário para mostrar a digitação
        let tempInput = document.getElementById('temp-typing-input');
        
        if (!tempInput) {
            tempInput = document.createElement('textarea');
            tempInput.id = 'temp-typing-input';
            tempInput.style.position = 'fixed';
            tempInput.style.top = '10px';
            tempInput.style.right = '10px';
            tempInput.style.width = '300px';
            tempInput.style.height = '100px';
            tempInput.style.zIndex = '9999';
            tempInput.style.border = '2px solid #667eea';
            tempInput.style.borderRadius = '10px';
            tempInput.style.padding = '10px';
            tempInput.style.fontSize = '14px';
            tempInput.style.backgroundColor = 'white';
            tempInput.placeholder = 'Área de digitação simulada...';
            document.body.appendChild(tempInput);
        }

        tempInput.value += char;
        tempInput.scrollTop = tempInput.scrollHeight;
    }

    clearMouseTrail() {
        this.mouseTrail.forEach(trail => {
            if (trail.parentNode) {
                trail.parentNode.removeChild(trail);
            }
        });
        this.mouseTrail = [];
    }

    updateStatus(className, text) {
        this.status.className = `status ${className}`;
        this.status.textContent = text;
    }
}

// Inicializar o simulador quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new MouseKeyboardSimulator();
});

// Adicionar alguns textos aleatórios para demonstração
const randomTexts = [
    "Simulador de mouse e teclado funcionando perfeitamente!",
    "Controle total sobre cliques por minuto e velocidade de digitação.",
    "Interface moderna com configurações intuitivas e responsivas.",
    "Desenvolvido com HTML5, CSS3 e JavaScript ES6+.",
    "Perfeito para testes, demonstrações e automação básica.",
    "Movimento aleatório ou circular do cursor configurável.",
    "Digitação automática com texto personalizado ou aleatório.",
    "Feedback visual com rastro do mouse e animações suaves."
];

// Função para adicionar textos aleatórios ao campo de texto
function addRandomText() {
    const textInput = document.getElementById('textToType');
    const randomText = randomTexts[Math.floor(Math.random() * randomTexts.length)];
    textInput.value = randomText;
}

// Adicionar botão para texto aleatório
document.addEventListener('DOMContentLoaded', () => {
    const textInput = document.getElementById('textToType');
    const randomTextBtn = document.createElement('button');
    randomTextBtn.textContent = '🎲 Texto Aleatório';
    randomTextBtn.style.marginTop = '10px';
    randomTextBtn.style.padding = '8px 16px';
    randomTextBtn.style.border = '2px solid #667eea';
    randomTextBtn.style.borderRadius = '20px';
    randomTextBtn.style.backgroundColor = 'transparent';
    randomTextBtn.style.color = '#667eea';
    randomTextBtn.style.cursor = 'pointer';
    randomTextBtn.style.fontWeight = '500';
    randomTextBtn.style.transition = 'all 0.3s ease';
    
    randomTextBtn.addEventListener('mouseenter', () => {
        randomTextBtn.style.backgroundColor = '#667eea';
        randomTextBtn.style.color = 'white';
    });
    
    randomTextBtn.addEventListener('mouseleave', () => {
        randomTextBtn.style.backgroundColor = 'transparent';
        randomTextBtn.style.color = '#667eea';
    });
    
    randomTextBtn.addEventListener('click', addRandomText);
    
    textInput.parentNode.appendChild(randomTextBtn);
});
