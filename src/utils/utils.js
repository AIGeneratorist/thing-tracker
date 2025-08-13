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

export function parseQueryParams({page: rawPage, limit: rawLimit, sort: rawSort}, schema) {
	let page;
	if (rawPage != undefined) {
		page = parseInt(rawPage);
		if (isNaN(page) || page < 1) {
			return {error: "Invalid page"};
		}
	} else {
		page = 1;
	}

	let limit;
	if (rawLimit != undefined) {
		limit = parseInt(rawLimit);
		if (isNaN(limit) || limit < 1) {
			return {error: "Invalid limit"};
		}
	} else {
		limit = 25;
	}

	let sortField;
	let sortOrder;
	if (rawSort) {
		if (rawSort.endsWith("Desc")) {
			sortField = rawSort.slice(0, -4);
			sortOrder = "desc";
		} else if (rawSort.endsWith("Asc")) {
			sortField = rawSort.slice(0, -3);
			sortOrder = "asc";
		} else {
			sortField = rawSort;
			sortOrder = "asc";
		}

		if (!schema[sortField] && sortField != "_id") {
			return {error: "Invalid sort field"};
		}
	} else {
		sortField = "_id";
		sortOrder = "desc";
	}

	return {
		data: {
			limit,
			skip: (page - 1) * limit,
			sort: [[sortField, sortOrder]]
		}
	};
}

export function parseSearchQuery(query, schema) {
	const filters = {};
	const defaultFilterWords = [];

	const queryRegex = /(\w+):(?:"(.+?)"|(\S+))|(\S+)/g;
	let match;
	while (match = queryRegex.exec(query)) { // eslint-disable-line no-cond-assign
		const operator = match[1];
		if (operator) {
			const foundFieldType = schema[operator];
			if (foundFieldType) {
				if (match[3] == "null") {
					filters[operator] = null;
				} else {
					const keywords = match[2] || match[3];
					if (foundFieldType == "boolean") {
						filters[operator] = !(["0", "false", "no"].includes(keywords.toLowerCase()));
					} else if (foundFieldType == "string") {
						filters[operator] = {
							$regex: new RegExp(keywords.replace(/([\^$\\.*+?()[\]{}|])/g, "\\$1"), "i")
						};
					}
				}
			}
		} else {
			defaultFilterWords.push(match[4].replace(/([\^$\\.*+?()[\]{}|])/g, "\\$1"));
		}
	}

	return {filters, defaultFilterWords};
}

export function dbResultToResponse(dbRes) {
	if (dbRes.data) {
		return Response.json(dbRes.data);
	}
	if (dbRes.error) {
		return Response.json({error: dbRes.error}, {status: dbRes.status});
	}
	return new Response();
}

export function convertToSlug(name) {
	return name.toLowerCase().replace(/[^0-9a-z]+/g, "-").replace(/^-|-$/g, "");
}
