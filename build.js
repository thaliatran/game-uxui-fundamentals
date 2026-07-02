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
  console.log('\n--- Step 2: Building Vietnamese (dist/index.html) ---');
  await build({
    configFile: false,
    plugins: [viteSingleFile()],
    build: {
      outDir: 'dist',
      emptyOutDir: true, // Clean the dist folder
      rollupOptions: {
        input: resolve(__dirname, 'index.html'),
      },
    },
  });

  // 3. Build English (dist/en/index.html)
  console.log('\n--- Step 3: Building English (dist/en/index.html) ---');
  await build({
    configFile: false,
    plugins: [viteSingleFile()],
    build: {
      outDir: 'dist',
      emptyOutDir: false, // DO NOT clean the dist folder so we keep the Vietnamese build
      rollupOptions: {
        input: resolve(__dirname, 'en/index.html'),
      },
    },
  });

  // 4. Build Vietnamese Instructor Page (dist/instructor.html)
  console.log('\n--- Step 4: Building Vietnamese Instructor Page (dist/instructor.html) ---');
  await build({
    configFile: false,
    plugins: [viteSingleFile()],
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      rollupOptions: {
        input: resolve(__dirname, 'instructor.html'),
      },
    },
  });

  // 5. Build English Instructor Page (dist/en/instructor.html)
  console.log('\n--- Step 5: Building English Instructor Page (dist/en/instructor.html) ---');
  await build({
    configFile: false,
    plugins: [viteSingleFile()],
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      rollupOptions: {
        input: resolve(__dirname, 'en/instructor.html'),
      },
    },
  });

  console.log('\n--- Build Completed Successfully! Output in dist/ ---');
} catch (error) {
  console.error('\nBuild failed with error:', error);
  process.exit(1);
}
