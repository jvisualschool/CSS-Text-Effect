
interface Point {
    x: number;
    y: number;
    z: number;
}

interface ProjectedPoint {
    x: number;
    y: number;
    z: number;
    scale: number;
}

const config = {
    count: { value: 80 },
    speed: { value: 0.002 },
    radius: { value: 300 },
    width: { value: 1 }
};

export interface HeroAnimationInstance {
    resize: (w: number, h: number) => void;
    mousemove: (x: number, y: number) => void;
    setTheme: (dark: boolean) => void;
    cleanup: () => void;
}

export function initHeroAnimation(canvas: HTMLCanvasElement, isDark: boolean): HeroAnimationInstance | null {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let width = canvas.width;
    let height = canvas.height;
    let animationId: number;
    let angle = 0;
    let isDarkMode = isDark;

    // Mouse Interaction
    const mouse = { x: width / 2, y: height / 2 };

    let points: Point[] = [];

    function initPoints() {
        points = [];
        for (let i = 0; i < config.count.value; i++) {
            const theta = Math.acos(2 * Math.random() - 1);
            const phi = Math.sqrt(config.count.value * Math.PI) * theta;
            const r = config.radius.value;
            points.push({
                x: r * Math.sin(theta) * Math.cos(phi),
                y: r * Math.sin(theta) * Math.sin(phi),
                z: r * Math.cos(theta)
            });
        }
    }

    function project(p: Point, width: number, height: number): ProjectedPoint {
        const mx = (mouse.x - width / 2) * 0.0001;
        const my = (mouse.y - height / 2) * 0.0001;

        const cosY = Math.cos(angle + mx);
        const sinY = Math.sin(angle + mx);
        const cosX = Math.cos(my);
        const sinX = Math.sin(my);

        // Rotate Y
        let x = p.x * cosY - p.z * sinY;
        let z = p.x * sinY + p.z * cosY;
        let y = p.y;

        // Rotate X
        let y1 = y * cosX - z * sinX;
        let z1 = z * cosX + y * sinX;

        const scale = 500 / (500 + z1 + config.radius.value + 100);

        return {
            x: width / 2 + x * scale,
            y: height / 2 + y1 * scale,
            z: z1,
            scale: scale
        };
    }

    function draw() {
        if (!ctx) return;

        // Use requested colors or fallback to active theme CSS variables logic if needed.
        // Requested: dark -> #0f172a, light -> #f8fafc
        const bg = isDarkMode ? '#0f172a' : '#f8fafc';

        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const pointColorBase = isDarkMode ? '255,255,255' : '0,0,0';
        const lineColor = isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';

        const projected = points.map(p => project(p, width, height));

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = config.width.value;

        ctx.beginPath();
        for (let i = 0; i < projected.length; i++) {
            for (let j = i + 1; j < projected.length; j++) {
                const p1 = projected[i];
                const p2 = projected[j];
                const dist = Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);

                if (dist < 60) {
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                }
            }
        }
        ctx.stroke();

        projected.forEach(p => {
            const size = 2 * p.scale;
            const alpha = (p.z + config.radius.value) / (2 * config.radius.value);
            const finalAlpha = Math.max(0.1, Math.min(1, alpha));

            ctx.fillStyle = `rgba(${pointColorBase}, ${finalAlpha * 0.8})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function animate() {
        angle += config.speed.value;
        draw();
        animationId = requestAnimationFrame(animate);
    }

    initPoints();
    animate();

    return {
        resize(w, h) {
            width = w;
            height = h;
            // initPoints(); // Recalculate only if points depend on width/height
        },
        mousemove(x, y) {
            // Adjust coordinates relative to canvas
            const rect = canvas.getBoundingClientRect();
            mouse.x = x - rect.left;
            mouse.y = y - rect.top;
        },
        setTheme(dark) {
            isDarkMode = dark;
        },
        cleanup() {
            cancelAnimationFrame(animationId);
        }
    };
}
