kaboom({
});

const GRAVITY = 3200; //Гравитация

const WIDTH = width();
const HEIGHT = height();

const BACKGROUND_COLOR = Color.fromHex('#b6e5ea'); //цвет фона
const PIPE_COLOR = Color.fromHex('#74c02e'); //цвет труб 

const PIPE_WIDTH = 64; //ширина трубы
const PIPE_BORDER = 4; //толщина труб
const PIPE_OPEN = 240; //расстояние между верхней и нижней трубой
const PIPE_MIN_HEIGHT = 60; // Минимальная высота трубы

const JUMP_FORCE = 800; //высота прыжка
let  speed  = 320; // нач скорость
const CEILING = -60; //верхняя граница

loadSprite('bird', '/assets/bird.png'); //птица 

//звуки
loadSound('click', '/assets/click.mp3'); //кнопка
loadSound('jump', '/assets/jump.mp3'); //прижки
loadSound('score', '/assets/score.mp3'); //пролет трубы
loadSound('hit', '/assets/hit.mp3'); // столкновение

//настройка физики и фона
setGravity(GRAVITY);
setBackground(BACKGROUND_COLOR);

//старт игры при клике мыши или пробеле
onKeyPress('space', () => go('game'));
onClick(() => go('game'));

const startGame = () => go('game'); //функция старта

//стартовое меню
scene('menu', () => {

    // заголовок
    add([
        text('🐦 Flappy Bird'),
        pos(WIDTH / 2, HEIGHT / 3),
        anchor('center'),
        scale(2),
    ]);

    // тень кнопки
    add([
        rect(200, 60, { radius: 10 }),
        pos(WIDTH / 2 + 5, HEIGHT / 2 + 5),
        anchor('center'),
        color(0, 0, 0),
        opacity(0.3),
    ]);

    // кнопка
    const button = add([
        rect(200, 60, { radius: 10 }),
        pos(WIDTH / 2, HEIGHT / 2),
        anchor('center'),
        color(0, 0, 0),
        area(),
        scale(1),
    ]);

    // текст кнопки
    add([
        text('Играть'),
        pos(button.pos),
        anchor('center'),
        color(255, 255, 255),
        scale(1.5),
    ]);

    // hover эффект
    button.onHover(() => {
        button.scale = vec2(1.1);
    });
    button.onHoverEnd(() => {
        button.scale = vec2(1);
    });

    // КЛИК СО ЗВУКОМ
    button.onClick(() => {
        play('click', { volume: 0.5 });
        button.scale = vec2(0.9);

        wait(0.1, () => {
            go('game');
        });
    });

    // запуск с клавиатуры
    onKeyPress('space', () => {
        play('click', { volume: 0.5 });
        wait(0.1, () => go('game'));
    });
});

//сцена игры
scene('game', () => {
    let bestScore = Number(localStorage.getItem('bestScore')) || 0; // Получение рекорда 
    let speed = 320; 
    let score = 0;

    //птичка
    const bird = add([
    sprite('bird'),
    pos(WIDTH / 4, HEIGHT / 2),
    area(),
    body(),
    scale(0.08), // расширение птички 957x750
    ]);

    // прижки птички
    const jump = () => {
        bird.vel.y = 0;
        bird.jump(JUMP_FORCE);
        play('jump');
    };

    //управление птичкой кликом мыши и пробелом
    onClick(() => jump());
    onKeyPress('space', () => jump());

    // трубы
    const createPipes = () => {
        const topPipeHeight = rand(
            PIPE_MIN_HEIGHT,
            HEIGHT - PIPE_MIN_HEIGHT - PIPE_OPEN
        );

        const bottomPipeHeight = HEIGHT - topPipeHeight - PIPE_OPEN;

        // верхняя труба
        add([
            rect(PIPE_WIDTH, topPipeHeight),
            pos(WIDTH - PIPE_BORDER, 0),
            color(PIPE_COLOR),
            outline(PIPE_BORDER),
            area(),
            move(LEFT, speed),
            offscreen({ destroy: true }),
            'pipe',
        ]);

        // нижняя труба 
        add([
            rect(PIPE_WIDTH, bottomPipeHeight),
            pos(WIDTH, topPipeHeight + PIPE_OPEN),
            color(PIPE_COLOR),
            outline(PIPE_BORDER),
            area(),
            move(LEFT, speed),
            offscreen({ destroy: true }),
            'pipe',
            { passed: false },
        ]);
    };

    loop(1, createPipes); //генерация труб каждую секунду

bird.onCollide('pipe', () => {
    play('hit');
    //сохранение рекорда
    if (score > bestScore) {  
        localStorage.setItem('bestScore', score);
    }

    go('lose', score);
});
// проверка падения за грицы
bird.onUpdate(() => {
    if (bird.pos.y > height() || bird.pos.y < 0) {

        if (score > bestScore) {
            localStorage.setItem('bestScore', score);
        }

        go('lose', score);
    }
});
    //счетчик 
    const scoreLabel = add([
        text(score),
        pos(WIDTH / 2, 80),
        anchor('center'),
        scale(2),
        fixed(),
        z(100),
    ]);

    const addScore = () => {
        score++;
        scoreLabel.text = score;
        play('score');

        speed += 5; //увеличение скорости игры за каждый столб
    };

    // проверка на "прошла ли птица трубу"
    onUpdate('pipe', (pipe) => {
        if (
            pipe.passed !== undefined &&
            !pipe.passed &&
            bird.pos.x > pipe.pos.x + PIPE_WIDTH
        ) {
            pipe.passed = true;
            addScore();
        }
    });
});

//сцена проигрыша
scene('lose', (score) => {
    let bestScore = Number(localStorage.getItem('bestScore')) || 0;

    // заголовок
    add([
        text('Game Over'),
        pos(WIDTH / 2, HEIGHT / 3),
        anchor('center'),
        scale(2),
        color(255, 0, 0),
    ]);

    // счёт
    add([
        text(`Счёт: ${score}`),
        pos(WIDTH / 2, HEIGHT / 2 - 40),
        anchor('center'),
        scale(1.5),
    ]);

    // рекорд
    add([
        text(`Рекорд: ${bestScore}`),
        pos(WIDTH / 2, HEIGHT / 2 + 10),
        anchor('center'),
        scale(1.5),
        color(255, 215, 0), 
    ]);

    // тень кнопки
    add([
        rect(200, 60, { radius: 10 }),
        pos(WIDTH / 2 + 5, HEIGHT / 2 + 100),
        anchor('center'),
        color(0, 0, 0),
        opacity(0.3),
    ]);

    // кнопка
    const button = add([
        rect(200, 60, { radius: 10 }),
        pos(WIDTH / 2, HEIGHT / 2 + 100),
        anchor('center'),
        color(0, 0, 0),
        area(),
    ]);

    // текст кнопки
    add([
        text('Заново'),
        pos(button.pos),
        anchor('center'),
        color(255, 255, 255),
        scale(1.2),
    ]);

    // hover
    button.onHover(() => {
        button.scale = vec2(1.1);
    });

    button.onHoverEnd(() => {
        button.scale = vec2(1);
    });

    // клик по кнопке
    button.onClick(() => {
        play('click');
        wait(0.1, startGame);
    });

    // запуск с клавиатуры
    onKeyPress('space', startGame);
});

go('menu');
