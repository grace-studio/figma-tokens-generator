#!/usr/bin/env node
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import {pathToFileURL} from 'url';

import {fetchFigmaVariables} from './figma/fetchVariables.js';
import {filterVisibleVariables} from './figma/filterVisibleVariables.js';
import {generateCssFromTokens} from './output/generateCss.js';
import {generateJsonFromTokens} from './output/generateJson.js';
import {generateKotlinFromTokens} from './output/generateKotlin.js';

/**
 * Försök läsa figma-tokens.config.js från projektets root
 */
async function loadConfig() {
  const configPath = path.resolve(process.cwd(), 'figma-tokens.config.js');
  if (!fs.existsSync(configPath)) return null;

  const mod = await import(pathToFileURL(configPath).href);
  return mod.default;
}

/**
 * Genererar ett output baserat på en config-entry
 */
async function generate(entry) {
  const token = process.env.FIGMA_TOKEN;
  if (!token) {
    console.error('❌ Missing FIGMA_TOKEN env variable.');
    process.exit(1);
  }

  if (!entry.fileKey) {
    throw new Error('Missing "fileKey" in config entry');
  }

  if (!entry.outputPath) {
    throw new Error('Missing "outputPath" in config entry');
  }

  const data = await fetchFigmaVariables(entry.fileKey, token);
  const filtered = filterVisibleVariables(data, {
    includeResolvedTypes: entry.includeResolvedTypes ?? [],
  });

  const format = entry.format ?? 'css';
  let output = '';

  switch (format) {
    case 'css':
      output = generateCssFromTokens(filtered, {
        allowedCollections: entry.allowedCollections ?? [],
        excludeRemoteVariables: entry.excludeRemoteVariables ?? false,
        colorFormat: entry.colorFormat ?? 'rgb',
        addVariablePrefix: entry.addVariablePrefix ?? false,
      });
      break;

    case 'json':
      output = generateJsonFromTokens(filtered);
      break;

    case 'kotlin':
      output = generateKotlinFromTokens(filtered);
      break;

    default:
      throw new Error(`Unknown format: ${format}`);
  }

  fs.writeFileSync(path.resolve(entry.outputPath), output);
  console.log(`✔ Generated ${entry.outputPath}`);
}

/**
 * CLI entrypoint
 */
async function run() {
  const config = await loadConfig();

  // =========================
  // CONFIG MODE
  // =========================
  if (config) {
    const entries = Array.isArray(config) ? config : [config];

    for (const entry of entries) {
      await generate(entry);
    }
    return;
  }

  // =========================
  // LEGACY CLI MODE
  // =========================
  const fileKey = process.argv[2];
  const outputPath = process.argv[3] || './variables.css';

  const formatArgIndex = process.argv.indexOf('--format');
  const format =
    formatArgIndex !== -1
      ? process.argv[formatArgIndex + 1]?.toLowerCase()
      : 'css';

  if (!fileKey) {
    console.error(
      'Usage: figma-tokens <fileKey> [outputPath] [--format css|json|kotlin]'
    );
    process.exit(1);
  }

  await generate({
    fileKey,
    outputPath,
    format,
    // allowedCollections: ['Mode'],
    excludeRemoteVariables: false,
    // colorFormat: 'hex',
  });
}

run().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
