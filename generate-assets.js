/**
 * Asset Generator for Tap Dash Hero
 * Uses Pollinations.ai API with Nano Banana Pro model
 */

import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ASSETS_DIR = path.join(__dirname, 'public', 'assets');

// Ensure assets directory exists
if (!fs.existsSync(ASSETS_DIR)) {
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
}

// Asset definitions with Nano Banana Pro prompts
const assets = [
    {
        filename: 'background_city.png',
        prompt: 'vibrant futuristic cyberpunk cityscape background, neon pink and cyan buildings with glowing windows, flying vehicles, dark purple starry sky, holographic advertisements, clean stylized game art, no characters, wide panoramic view',
        model: 'flux'
    },
    {
        filename: 'background_mid.png',
        prompt: 'cyberpunk mid-layer parallax background, floating platforms, neon clouds, holographic structures, transparent elements, game asset layer, vibrant colors',
        model: 'flux'
    },
    {
        filename: 'background_close.png',
        prompt: 'cyberpunk foreground parallax layer, close neon light beams, translucent energy barriers, foreground game asset, vibrant cyan and pink glow',
        model: 'flux'
    },
    {
        filename: 'player_run_1.png',
        prompt: 'cyberpunk futuristic runner character, dynamic running pose frame 1, neon cyan and pink glowing armor, sleek design, energetic pose, clean white background, game sprite, vibrant colors',
        model: 'flux'
    },
    {
        filename: 'player_run_2.png',
        prompt: 'cyberpunk futuristic runner character, dynamic running pose frame 2, neon cyan and pink glowing armor, mid-stride action, energy trail, clean white background, game sprite, vibrant colors',
        model: 'flux'
    },
    {
        filename: 'player_run_3.png',
        prompt: 'cyberpunk futuristic runner character, dynamic running pose frame 3, neon cyan and pink glowing armor, powerful stride, motion blur, clean white background, game sprite, vibrant colors',
        model: 'flux'
    },
    {
        filename: 'obstacle_1.png',
        prompt: 'holographic barrier obstacle, cyan energy field, glowing edges, futuristic game asset, clean white background, vibrant neon effect',
        model: 'flux'
    },
    {
        filename: 'obstacle_2.png',
        prompt: 'broken robot drone wreckage obstacle, cyberpunk style, sparking wires, pink and cyan lights, futuristic game asset, clean white background',
        model: 'flux'
    },
    {
        filename: 'obstacle_3.png',
        prompt: 'energy spike trap obstacle, pink lightning effects, glowing spikes, dangerous cyberpunk hazard, clean white background, vibrant neon',
        model: 'flux'
    },
    {
        filename: 'powerup_shield.png',
        prompt: 'glowing force field shield icon, cyan bubble energy, game power-up icon, clean white background, vibrant glowing effect',
        model: 'flux'
    },
    {
        filename: 'powerup_magnet.png',
        prompt: 'magnetic energy swirl icon, pink and purple vortex, game power-up collectible, clean white background, glowing magnetic field',
        model: 'flux'
    },
    {
        filename: 'powerup_boost.png',
        prompt: 'speed boost flame icon, yellow and orange fire trail, rocket boost, game power-up, clean white background, vibrant energy effect',
        model: 'flux'
    },
    {
        filename: 'coin.png',
        prompt: 'neon cryptocurrency digital coin, holographic money, cyan and gold glow, futuristic collectible, clean white background, game asset icon',
        model: 'flux'
    },
    {
        filename: 'logo.png',
        prompt: 'TAP DASH HERO futuristic game logo, cyberpunk style text, neon pink and cyan glowing letters, bold typography, energy effects, transparent background',
        model: 'flux'
    }
];

// Download image from URL
function downloadImage(url, filepath) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(filepath);
        https.get(url, (response) => {
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                console.log(`✓ Downloaded: ${path.basename(filepath)}`);
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filepath, () => { }); // Delete the file if error
            reject(err);
        });
    });
}

// Generate all assets
async function generateAssets() {
    console.log('🎨 Generating game assets with Nano Banana Pro style...\n');

    for (const asset of assets) {
        try {
            // Pollinations.ai API URL with model parameter
            const encodedPrompt = encodeURIComponent(asset.prompt);
            const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&model=${asset.model}&nologo=true&enhance=true`;

            const filepath = path.join(ASSETS_DIR, asset.filename);

            console.log(`Generating: ${asset.filename}...`);
            await downloadImage(imageUrl, filepath);

            // Add delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 2000));

        } catch (error) {
            console.error(`✗ Failed to generate ${asset.filename}:`, error.message);
        }
    }

    console.log('\n✨ Asset generation complete!');
}

// Run the generator
generateAssets().catch(console.error);
