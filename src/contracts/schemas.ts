import { Validator } from '@cfworker/json-schema'
import type { Schema, ValidationResult } from '@cfworker/json-schema'

import catalogEntryJson from '../../prompts/schemas/catalog-entry.schema.json'
import colorEntryJson from '../../prompts/schemas/color-entry.schema.json'
import designJson from '../../prompts/schemas/design.schema.json'
import errorJson from '../../prompts/schemas/error.schema.json'
import mcpDesignSummaryJson from '../../prompts/schemas/mcp-design-summary.schema.json'
import mcpDesignJson from '../../prompts/schemas/mcp-design.schema.json'
import searchQueryJson from '../../prompts/schemas/search-query.schema.json'

import type { CatalogEntry } from './generated/catalog-entry'
import type { ColorEntry } from './generated/color-entry'
import type { Design } from './generated/design'
import type { ErrorBody } from './generated/error'
import type { McpDesignSummary } from './generated/mcp-design-summary'
import type { McpDesign } from './generated/mcp-design'
import type { SearchQuery } from './generated/search-query'

const schemas = [
  designJson,
  catalogEntryJson,
  colorEntryJson,
  searchQueryJson,
  mcpDesignJson,
  mcpDesignSummaryJson,
  errorJson,
] as Schema[]

function createValidator(schema: Schema): Validator {
  const validator = new Validator(schema, '2020-12', false)
  for (const dependency of schemas) {
    if (dependency.$id !== schema.$id) validator.addSchema(dependency)
  }
  return validator
}

const validators = {
  catalogEntry: createValidator(catalogEntryJson as Schema),
  colorEntry: createValidator(colorEntryJson as Schema),
  design: createValidator(designJson as Schema),
  error: createValidator(errorJson as Schema),
  mcpDesign: createValidator(mcpDesignJson as Schema),
  mcpDesignSummary: createValidator(mcpDesignSummaryJson as Schema),
  searchQuery: createValidator(searchQueryJson as Schema),
}

export const schemaDocuments = {
  catalogEntry: catalogEntryJson,
  colorEntry: colorEntryJson,
  design: designJson,
  error: errorJson,
  mcpDesign: mcpDesignJson,
  mcpDesignSummary: mcpDesignSummaryJson,
  searchQuery: searchQueryJson,
} as const

export function validateCatalogEntry(value: unknown): value is CatalogEntry {
  return validators.catalogEntry.validate(value).valid
}

export function validateColorEntry(value: unknown): value is ColorEntry {
  return validators.colorEntry.validate(value).valid
}

export function validateDesign(value: unknown): value is Design {
  return validators.design.validate(value).valid
}

export function validateErrorBody(value: unknown): value is ErrorBody {
  return validators.error.validate(value).valid
}

export function validateMcpDesign(value: unknown): value is McpDesign {
  return validators.mcpDesign.validate(value).valid
}

export function validateMcpDesignSummary(
  value: unknown,
): value is McpDesignSummary {
  return validators.mcpDesignSummary.validate(value).valid
}

export function validateSearchQuery(value: unknown): value is SearchQuery {
  return validators.searchQuery.validate(value).valid
}

export function inspectDesign(value: unknown): ValidationResult {
  return validators.design.validate(value)
}

export function inspectCatalogEntry(value: unknown): ValidationResult {
  return validators.catalogEntry.validate(value)
}

export function inspectSearchQuery(value: unknown): ValidationResult {
  return validators.searchQuery.validate(value)
}
