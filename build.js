import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

try {
  // 1. Run compilation first
  console.log('--- Step 1: Compiling Templates ---');
  execSync('node compile.js', { stdio: 'inherit' });

  // 2. Build Vietnamese (root index.html)
  console.log('\n--- Step 2: Building Vietnamese (out/index.html) ---');
  await build({
    configFile: false,
    plugins: [viteSingleFile()],
    build: {
      outDir: 'out',
      emptyOutDir: true, // Clean the out folder
      rollupOptions: {
        input: resolve(__dirname, 'index.html'),
      },
    },
  });

  // 3. Build English (out/en/index.html)
  console.log('\n--- Step 3: Building English (out/en/index.html) ---');
  await build({
    configFile: false,
    plugins: [viteSingleFile()],
    build: {
      outDir: 'out',
      emptyOutDir: false, // DO NOT clean the out folder so we keep the Vietnamese build
      rollupOptions: {
        input: resolve(__dirname, 'en/index.html'),
      },
    },
  });

  // 4. Build Vietnamese Instructor Page (out/instructor.html)
  console.log('\n--- Step 4: Building Vietnamese Instructor Page (out/instructor.html) ---');
  await build({
    configFile: false,
    plugins: [viteSingleFile()],
    build: {
      outDir: 'out',
      emptyOutDir: false,
      rollupOptions: {
        input: resolve(__dirname, 'instructor.html'),
      },
    },
  });

  // 5. Build English Instructor Page (out/en/instructor.html)
  console.log('\n--- Step 5: Building English Instructor Page (out/en/instructor.html) ---');
  await build({
    configFile: false,
    plugins: [viteSingleFile()],
    build: {
      outDir: 'out',
      emptyOutDir: false,
      rollupOptions: {
        input: resolve(__dirname, 'en/instructor.html'),
      },
    },
  });

  console.log('\n--- Build Completed Successfully! Output in out/ ---');
} catch (error) {
  console.error('\nBuild failed with error:', error);
  process.exit(1);
}
