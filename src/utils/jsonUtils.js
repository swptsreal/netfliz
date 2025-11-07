import { isArray, isString } from 'lodash'

/**
 * json array string -> array
 * @param jsonArrayString array
 * @returns {*|*[]}
 */
export function extractJsonArray(jsonArrayString) {
    try {
        if (isArray(jsonArrayString)) return jsonArrayString
        if (!isString(jsonArrayString)) return []
        return JSON.parse(jsonArrayString)
    } catch (e) {
        return []
    }
}
