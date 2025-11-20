import {BSON} from "mongodb";
import mongoose from "mongoose";

const SchemaTypes = mongoose.Schema.Types;

export function parseQueryParams({page: rawPage, limit: rawLimit, sort: rawSort}, model) {
	let options = {};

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

	if (rawSort) {
		let sortField;
		let sortOrder;
		if (rawSort.endsWith("Desc")) {
			sortField = rawSort.slice(0, -4);
			sortOrder = -1;
		} else if (rawSort.endsWith("Asc")) {
			sortField = rawSort.slice(0, -3);
			sortOrder = 1;
		} else {
			sortField = rawSort;
			sortOrder = 1;
		}

		const attributes = model.schema.tree;
		let sortProps = attributes[sortField];
		if (sortProps) {
			options.sort = [[sortField, sortOrder]];
		} else {
			const specialSort = model.specialSorts?.find(ss => ss.name == sortField);
			if (!specialSort) {
				return {error: "Invalid sort field"};
			}

			sortProps = specialSort;
			options = specialSort.getOptions(sortOrder);
		}

		if (options.sort[0][options.sort[0].length - 1] == 1 && sortField != "_id" && !sortProps.required) {
			options.sortTemp = sortField;
		}
	} else {
		options.sort = [["_id", -1]];
	}

	return {
		data: {
			...options,
			limit,
			skip: (page - 1) * limit
		}
	};
}

export function parseSearchQuery(query, model) {
	let options = {};

	const filters = {};
	const defaultFilterWords = [];

	const queryRegex = /(\w+):(?:"(.+?)"|(\S+))|(\S+)/g;
	let match;
	while (match = queryRegex.exec(query)) { // eslint-disable-line no-cond-assign
		const operator = match[1];
		if (operator) {
			const foundField = model.schema.tree[operator];
			const keywords = match[2] || match[3];
			if (foundField) {
				if (match[3] == "null") {
					filters[operator] = null;
				} else {
					if (foundField.type == SchemaTypes.Boolean) {
						filters[operator] = !(["0", "false", "no"].includes(keywords.toLowerCase()));
					} else if (foundField.type == SchemaTypes.String) {
						filters[operator] = {
							$regex: new RegExp(keywords.replace(/([\^$\\.*+?()[\]{}|])/g, "\\$1"), "i")
						};
					}
				}
			} else {
				const specialOperator = model.specialSearchOperators.find(sso => sso.name == operator);
				if (specialOperator) {
					options = specialOperator.getOptions(keywords);
				}
			}
		} else {
			defaultFilterWords.push(match[4].replace(/([\^$\\.*+?()[\]{}|])/g, "\\$1"));
		}
	}

	return {options, filters, defaultFilterWords};
}

export function errorToDbResult(err) {
	if (err instanceof BSON.BSONError) {
		return {error: "Invalid ID", status: 404};
	}
	if (err instanceof mongoose.Error.ValidationError) {
		return {error: err.message, status: 400};
	}
	return {error: `Server error: ${err}`, status: 500};
}

export function dbResultToResponse(dbRes, {format} = {}) {
	if (dbRes.data) {
		return Response.json(format?.(dbRes.data) || dbRes.data);
	}
	if (dbRes.error) {
		return Response.json({error: dbRes.error}, {status: dbRes.status});
	}
	return new Response();
}

export function transformThingForClient(thing) {
	return {
		...thing.toJSON(),
		_id: thing._id.toString(),
		typeId: thing.type?._id.toString() || null,
		type: thing.type ?
			{...thing.type.toJSON(), _id: thing.type._id.toString()} :
			null
	};
}

export function transformThingForAPI(thing) {
	return {
		...thing.toJSON(),
		type: thing.type?.toJSON() || null
	};
}

export function convertToSlug(name) {
	return name.toLowerCase().replace(/[^0-9a-z]+/g, "-").replace(/^-|-$/g, "");
}
