import { CanvasTexture, RepeatWrapping, LinearFilter, LinearMipMapLinearFilter } from 'three';

// Texture cache - generates once, reuses forever
const textureCache = new Map<string, CanvasTexture>();

export class TextureGenerator {
    private static getOrCreate(key: string, generator: () => CanvasTexture): CanvasTexture {
        if (textureCache.has(key)) {
            return textureCache.get(key)!;
        }
        const texture = generator();
        textureCache.set(key, texture);
        return texture;
    }

    static generateSlateTexture(width = 256, height = 256): CanvasTexture {
        return this.getOrCreate('slate', () => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d')!;

            // Base slate color - dark blue-grey
            const gradient = ctx.createLinearGradient(0, 0, width, height);
            gradient.addColorStop(0, '#1a1d21');
            gradient.addColorStop(0.5, '#1e2227');
            gradient.addColorStop(1, '#1a1d21');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);

            // Layered stone texture - horizontal striations
            for (let i = 0; i < 30; i++) {
                const y = Math.random() * height;
                const lineHeight = 1 + Math.random() * 3;
                const alpha = 0.02 + Math.random() * 0.04;
                
                ctx.fillStyle = Math.random() > 0.5 
                    ? `rgba(255, 255, 255, ${alpha})`
                    : `rgba(0, 0, 0, ${alpha})`;
                ctx.fillRect(0, y, width, lineHeight);
            }

            // Subtle grain
            for (let i = 0; i < 3000; i++) {
                const x = Math.random() * width;
                const y = Math.random() * height;
                const size = Math.random() * 1.5;
                const alpha = Math.random() * 0.08;
                ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
                ctx.fillRect(x, y, size, size);
            }

            // A few subtle veins
            for (let i = 0; i < 5; i++) {
                ctx.beginPath();
                let x = Math.random() * width;
                let y = Math.random() * height;
                ctx.moveTo(x, y);
                
                for (let j = 0; j < 8; j++) {
                    x += (Math.random() - 0.5) * 60;
                    y += Math.random() * 40;
                    ctx.lineTo(x, y);
                }
                
                ctx.strokeStyle = `rgba(100, 110, 120, ${0.1 + Math.random() * 0.15})`;
                ctx.lineWidth = 0.5 + Math.random() * 1;
                ctx.stroke();
            }

            const texture = new CanvasTexture(canvas);
            texture.wrapS = texture.wrapT = RepeatWrapping;
            texture.repeat.set(2, 2);
            texture.minFilter = LinearMipMapLinearFilter;
            texture.magFilter = LinearFilter;
            texture.generateMipmaps = true;
            return texture;
        });
    }

    static generateSlateNormalMap(width = 256, height = 256): CanvasTexture {
        return this.getOrCreate('slate-normal', () => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d')!;

            // Base normal (pointing up)
            ctx.fillStyle = '#8080ff';
            ctx.fillRect(0, 0, width, height);

            // Horizontal striations for slate layers
            for (let i = 0; i < 40; i++) {
                const y = Math.random() * height;
                const lineHeight = 1 + Math.random() * 2;
                
                // Alternate between raised and lowered
                const isRaised = Math.random() > 0.5;
                ctx.fillStyle = isRaised 
                    ? `rgba(140, 140, 255, 0.3)` 
                    : `rgba(100, 100, 220, 0.3)`;
                ctx.fillRect(0, y, width, lineHeight);
            }

            // Subtle surface variation
            for (let i = 0; i < 50; i++) {
                const x = Math.random() * width;
                const y = Math.random() * height;
                const size = 3 + Math.random() * 15;
                
                const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
                const variation = Math.random() > 0.5 ? 145 : 110;
                gradient.addColorStop(0, `rgba(${variation}, ${variation}, 255, 0.15)`);
                gradient.addColorStop(1, 'rgba(128, 128, 255, 0)');
                
                ctx.fillStyle = gradient;
                ctx.fillRect(x - size, y - size, size * 2, size * 2);
            }

            const texture = new CanvasTexture(canvas);
            texture.wrapS = texture.wrapT = RepeatWrapping;
            texture.repeat.set(2, 2);
            texture.minFilter = LinearMipMapLinearFilter;
            texture.magFilter = LinearFilter;
            return texture;
        });
    }

    static generateSlateRoughnessMap(width = 256, height = 256): CanvasTexture {
        return this.getOrCreate('slate-roughness', () => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d')!;

            // Mid-grey base (medium roughness)
            ctx.fillStyle = '#999';
            ctx.fillRect(0, 0, width, height);

            // Variation
            for (let i = 0; i < 2000; i++) {
                const x = Math.random() * width;
                const y = Math.random() * height;
                const size = Math.random() * 3;
                const val = 100 + Math.floor(Math.random() * 80);
                ctx.fillStyle = `rgba(${val}, ${val}, ${val}, 0.3)`;
                ctx.fillRect(x, y, size, size);
            }

            const texture = new CanvasTexture(canvas);
            texture.wrapS = texture.wrapT = RepeatWrapping;
            texture.repeat.set(2, 2);
            texture.minFilter = LinearMipMapLinearFilter;
            texture.magFilter = LinearFilter;
            return texture;
        });
    }

    // Legacy methods kept for compatibility but now cached
    static generateStoneTexture(width = 256, height = 256, color = '#333'): CanvasTexture {
        return this.generateSlateTexture(width, height);
    }

    static generateRoughnessMap(width = 256, height = 256): CanvasTexture {
        return this.generateSlateRoughnessMap(width, height);
    }

    static generateNormalMap(width = 256, height = 256): CanvasTexture {
        return this.generateSlateNormalMap(width, height);
    }
}
