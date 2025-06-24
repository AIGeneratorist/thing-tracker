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

export function parseQueryParams(req, schema) {
	const rawPage = req.nextUrl.searchParams.get("page");
	let page;
	if (rawPage) {
		page = parseInt(rawPage);
		if (isNaN(page) || page < 1) {
			return {error: "Invalid page"};
		}
	} else {
		page = 1;
	}

	const rawLimit = req.nextUrl.searchParams.get("limit");
	let limit;
	if (rawLimit) {
		limit = parseInt(rawLimit);
		if (isNaN(limit) || limit < 1) {
			return {error: "Invalid limit"};
		}
	} else {
		limit = 25;
	}

	const rawSort = req.nextUrl.searchParams.get("sort");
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
