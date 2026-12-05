#!/usr/bin/env node
// Checks the plugin before it is submitted: the manifest, mcp.json, the frontmatter of every
// skill, rule and command, that every tool they name exists on the LLMagnet MCP server
// (scripts/mcp-tools.json), and the wording rules in the copy. No dependencies.
// Usage: node scripts/validate.mjs [pluginDir]

import { promises as fs } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const PLUGIN_NAME = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/
/** A backticked snake_case word is read as a tool name: `get_recommendations`. */
const TOOL_REFERENCE = /`([a-z][a-z0-9]*(?:_[a-z0-9]+)+)`/g
const MANIFEST_PATH_FIELDS = ['logo', 'rules', 'agents', 'skills', 'commands', 'hooks', 'mcpServers']

/** Copy rules: [pattern, why]. Checked in every Markdown file and the manifest. */
const FORBIDDEN_WORDING = [
  [/\bmonitor(ing|s|ed)?\b/i, 'LLMagnet is not described as monitoring'],
  [/\bCursor AI\b/, 'say "Cursor", not "Cursor AI"'],
  [/WordPress plugin/i, 'the LLMagnet WordPress plugin is not mentioned here'],
]

async function exists(target) {
  try {
    await fs.access(target)
    return true
  } catch {
    return false
  }
}

async function listFiles(dir) {
  if (!(await exists(dir))) return []
  const out = []
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await listFiles(full)))
    else if (entry.isFile()) out.push(full)
  }
  return out
}

/** Minimal YAML frontmatter reader: one `key: value` per line, which is all the plugin uses. */
export function parseFrontmatter(content) {
  const text = content.replace(/\r\n/g, '\n')
  if (!text.startsWith('---\n')) return null
  const end = text.indexOf('\n---\n', 4)
  if (end === -1) return null
  const fields = {}
  for (const line of text.slice(4, end).split('\n')) {
    const separator = line.indexOf(':')
    if (separator === -1 || line.trim().startsWith('#')) continue
    fields[line.slice(0, separator).trim()] = line.slice(separator + 1).trim()
  }
  return { fields, body: text.slice(end + 5) }
}

export function findToolReferences(markdown) {
  return [...new Set([...markdown.matchAll(TOOL_REFERENCE)].map((match) => match[1]))]
}

function isSafeRelativePath(value) {
  if (/^https?:\/\//.test(value)) return true
  if (path.isAbsolute(value)) return false
  const normalized = path.posix.normalize(value.replace(/\\/g, '/'))
  return normalized !== '..' && !normalized.startsWith('../')
}

function pathValues(value) {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(pathValues)
  return []
}

async function readJson(file, errors, label) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'))
  } catch (error) {
    errors.push(`${label}: ${error.code === 'ENOENT' ? 'missing' : `invalid JSON (${error.message})`}`)
    return null
  }
}

/**
 * Validates a plugin folder. Returns the problems found; an empty `errors` means it passes.
 * @param {string} root plugin folder (the one holding .cursor-plugin/plugin.json)
 * @returns {Promise<{ errors: string[], toolReferences: string[] }>}
 */
export async function validatePlugin(root) {
  const errors = []
  const rel = (file) => path.relative(root, file)

  const manifest = await readJson(path.join(root, '.cursor-plugin', 'plugin.json'), errors, '.cursor-plugin/plugin.json')
  if (manifest) {
    if (typeof manifest.name !== 'string' || !PLUGIN_NAME.test(manifest.name)) {
      errors.push('plugin.json: "name" must be lowercase kebab-case (alphanumerics, hyphens, periods)')
    }
    if (typeof manifest.description !== 'string' || manifest.description.length === 0) {
      errors.push('plugin.json: "description" is required for the marketplace listing')
    }
    if (manifest.version !== undefined && !SEMVER.test(manifest.version)) {
      errors.push('plugin.json: "version" must be a semantic version')
    }
    if (manifest.author !== undefined && (typeof manifest.author !== 'object' || typeof manifest.author?.name !== 'string')) {
      errors.push('plugin.json: "author" must be an object with a "name"')
    }
    for (const field of MANIFEST_PATH_FIELDS) {
      for (const value of pathValues(manifest[field])) {
        if (!isSafeRelativePath(value)) errors.push(`plugin.json: "${field}" path "${value}" must be relative, without ".."`)
        else if (!/^https?:\/\//.test(value) && !(await exists(path.join(root, value)))) {
          errors.push(`plugin.json: "${field}" points to a missing path "${value}"`)
        }
      }
    }
  }

  const mcp = await readJson(path.join(root, 'mcp.json'), errors, 'mcp.json')
  const servers = mcp?.mcpServers && typeof mcp.mcpServers === 'object' ? Object.entries(mcp.mcpServers) : []
  if (mcp && servers.length === 0) errors.push('mcp.json: "mcpServers" has no server')
  for (const [name, server] of servers) {
    if (typeof server?.url !== 'string' || !server.url.startsWith('https://')) {
      errors.push(`mcp.json: server "${name}" needs an https "url"`)
    }
  }

  const known = await readJson(path.join(root, 'scripts', 'mcp-tools.json'), errors, 'scripts/mcp-tools.json')
  const knownTools = new Set(Array.isArray(known?.tools) ? known.tools.map((tool) => tool.name) : [])

  const markdownFiles = []
  const skillDirs = (await exists(path.join(root, 'skills')))
    ? (await fs.readdir(path.join(root, 'skills'), { withFileTypes: true })).filter((entry) => entry.isDirectory())
    : []
  for (const dir of skillDirs) {
    const file = path.join(root, 'skills', dir.name, 'SKILL.md')
    if (!(await exists(file))) {
      errors.push(`skills/${dir.name}: SKILL.md is missing`)
      continue
    }
    markdownFiles.push({ file, kind: 'skill', expectedName: dir.name })
  }
  for (const file of await listFiles(path.join(root, 'rules'))) {
    if (/\.(mdc|md|markdown)$/.test(file)) markdownFiles.push({ file, kind: 'rule' })
  }
  for (const file of await listFiles(path.join(root, 'commands'))) {
    if (/\.(mdc|md|markdown|txt)$/.test(file)) {
      markdownFiles.push({ file, kind: 'command', expectedName: path.basename(file).replace(/\.[^.]+$/, '') })
    }
  }

  const toolReferences = new Set()
  for (const { file, kind, expectedName } of markdownFiles) {
    const content = await fs.readFile(file, 'utf8')
    const parsed = parseFrontmatter(content)
    if (!parsed) {
      errors.push(`${rel(file)}: YAML frontmatter is missing`)
      continue
    }
    const { fields } = parsed
    if (!fields.description) errors.push(`${rel(file)}: frontmatter needs a "description"`)
    if (kind === 'rule') {
      if (fields.alwaysApply !== 'true' && fields.alwaysApply !== 'false') {
        errors.push(`${rel(file)}: frontmatter "alwaysApply" must be true or false`)
      }
    } else {
      if (!fields.name || !KEBAB.test(fields.name)) errors.push(`${rel(file)}: frontmatter "name" must be kebab-case`)
      else if (fields.name !== expectedName) errors.push(`${rel(file)}: frontmatter name "${fields.name}" must match "${expectedName}"`)
    }
    for (const tool of findToolReferences(content)) {
      toolReferences.add(tool)
      if (!knownTools.has(tool)) errors.push(`${rel(file)}: \`${tool}\` is not a tool of the LLMagnet MCP server`)
    }
  }

  const copyFiles = [...markdownFiles.map((entry) => entry.file), path.join(root, 'README.md'), path.join(root, '.cursor-plugin', 'plugin.json')]
  if (!(await exists(path.join(root, 'README.md')))) errors.push('README.md is missing')
  if (!(await exists(path.join(root, 'LICENSE')))) errors.push('LICENSE is missing')
  for (const file of copyFiles) {
    if (!(await exists(file))) continue
    const content = await fs.readFile(file, 'utf8')
    for (const [pattern, why] of FORBIDDEN_WORDING) {
      if (pattern.test(content)) errors.push(`${rel(file)}: ${why} (matched ${pattern})`)
    }
    if (file.endsWith('README.md')) {
      for (const tool of findToolReferences(content)) {
        if (!knownTools.has(tool)) errors.push(`README.md: \`${tool}\` is not a tool of the LLMagnet MCP server`)
      }
    }
  }

  return { errors, toolReferences: [...toolReferences].sort() }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'))
  const { errors, toolReferences } = await validatePlugin(root)
  if (errors.length > 0) {
    console.error(`Validation failed:\n${errors.map((error) => `- ${error}`).join('\n')}`)
    process.exit(1)
  }
  console.log(`Validation passed. ${toolReferences.length} LLMagnet tools referenced.`)
}
