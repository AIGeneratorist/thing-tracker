export function parseInputWithSchema(input, schema, fillNulls = true) {
	const parsedInput = {};
	for (const fieldName in schema) {
		const fieldValue = input[fieldName];
		const fieldType = schema[fieldName];
		if (fieldValue !== undefined && fieldValue !== null) {
			if (fieldType == "boolean") {
				parsedInput[fieldName] = !!fieldValue &&
					!(["0", "false", "no"].includes(fieldValue.toString().toLowerCase()));
			} else if (fieldType == "object") {
				parsedInput[fieldName] = {...fieldValue};
			} else if (fieldType == "string") {
				parsedInput[fieldName] = fieldValue.toString();
			}
		} else if (fieldValue === null || fillNulls) {
			parsedInput[fieldName] = fieldType == "object" ? {} : null;
		}
	}
	return parsedInput;
}
