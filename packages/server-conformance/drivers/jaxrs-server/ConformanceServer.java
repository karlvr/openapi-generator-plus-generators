package com.example.conformance;

/**
 * The implementation of the <code>conformance</code> suite for a generated JAX-RS server.
 *
 * <p>Each service method records what it received, in the form that the suite's cases expect, and
 * returns the response that the current case needs. A method that receives a model reports it as the
 * generated JSON provider writes it.</p>
 */
public class ConformanceServer extends ServerConformanceHarness {

	/** The date-time of the response models. Keep it the same as <code>WHEN</code> in the suite. */
	private static final java.time.OffsetDateTime WHEN = java.time.OffsetDateTime.parse("2020-01-02T03:04:05.678Z");

	/** The date of the response models. Keep it the same as <code>DAY</code> in the suite. */
	private static final java.time.LocalDate DAY = java.time.LocalDate.parse("2020-01-02");

	public static void main(String[] args) throws Exception {
		new ConformanceServer().serve(Integer.parseInt(args[0]));
	}

	@Override
	protected java.util.List<Object> services() {
		return java.util.Arrays.asList(new Query(), new Root(), new Form(), new Multipart(), new Json(), new Body(), new Response(), new Security());
	}

	private static com.example.model.ResponseObject responseObject() {
		return new com.example.model.ResponseObject().name("n").count(2).when(WHEN).day(DAY);
	}

	private static com.example.model.ResponseObject otherResponseObject() {
		return new com.example.model.ResponseObject().name("m").count(3).when(WHEN).day(DAY);
	}

	private class Query implements com.example.service.QueryApiService {

		@Override
		public void queryScalars(com.example.params.QueryScalarsParams params) {
			java.util.Map<String, Object> received = received();
			put(received, "str", params.getStr());
			put(received, "num", params.getNum());
			put(received, "dbl", params.getDbl());
			put(received, "flag", params.getFlag());
			put(received, "when", params.getWhen());
			put(received, "day", params.getDay());
			record("queryScalars", received);
		}

		@Override
		public void queryArrays(com.example.params.QueryArraysParams params) {
			java.util.Map<String, Object> received = received();
			put(received, "formExplode", params.getFormExplode());
			put(received, "formNoExplode", params.getFormNoExplode() != null ? params.getFormNoExplode().getContents() : null);
			put(received, "pipe", params.getPipe() != null ? params.getPipe().getContents() : null);
			put(received, "space", params.getSpace() != null ? params.getSpace().getContents() : null);
			put(received, "dateTimes", params.getDateTimes());
			record("queryArrays", received);
		}

		@Override
		public void queryObjects(com.example.params.QueryObjectsParams params) {
			java.util.Map<String, Object> received = received();
			put(received, "explode", params.getExplode());
			put(received, "noExplode", params.getNoExplode());
			put(received, "deep", params.getDeep());
			record("queryObjects", received);
		}

		@Override
		public void queryHeaders(com.example.params.QueryHeadersParams params) {
			java.util.Map<String, Object> received = received();
			put(received, "X-Text", params.getXText());
			put(received, "X-Numbers", params.getXNumbers() != null ? params.getXNumbers().getContents() : null);
			record("queryHeaders", received);
		}

		@Override
		public void queryCookies(com.example.params.QueryCookiesParams params) {
			java.util.Map<String, Object> received = received();
			put(received, "sessionId", params.getSessionId());
			put(received, "theme", params.getTheme());
			record("queryCookies", received);
		}

		@Override
		public void queryRequired(com.example.params.QueryRequiredParams params) {
			java.util.Map<String, Object> received = received();
			put(received, "needed", params.getNeeded());
			put(received, "optional", params.getOptional());
			put(received, "X-Needed", params.getXNeeded());
			record("queryRequired", received);
		}

		@Override
		public void queryDelimited(com.example.params.QueryDelimitedParams params) {
			java.util.Map<String, Object> received = received();
			put(received, "ids", params.getIds() != null ? params.getIds().getContents() : null);
			put(received, "pipeNumbers", params.getPipeNumbers() != null ? params.getPipeNumbers().getContents() : null);
			put(received, "spaceNumbers", params.getSpaceNumbers() != null ? params.getSpaceNumbers().getContents() : null);
			record("queryDelimited", received);
		}

		@Override
		public void queryPathSegment(String value) {
			java.util.Map<String, Object> received = received();
			put(received, "value", value);
			record("queryPathSegment", received);
		}
	}

	private class Root implements com.example.service.RootApiService {

		@Override
		public void root() {
			record("root");
		}
	}

	private class Form implements com.example.service.FormApiService {

		private void form(String operation, javax.ws.rs.core.MultivaluedHashMap<String, String> request) {
			java.util.Map<String, Object> received = received();
			put(received, "body", request);
			record(operation, received);
		}

		@Override
		public void formScalars(javax.ws.rs.core.MultivaluedHashMap<String, String> request) {
			form("formScalars", request);
		}

		@Override
		public void formArrays(javax.ws.rs.core.MultivaluedHashMap<String, String> request) {
			form("formArrays", request);
		}

		@Override
		public void formObjects(javax.ws.rs.core.MultivaluedHashMap<String, String> request) {
			form("formObjects", request);
		}

		@Override
		public void formDelimitedExplode(javax.ws.rs.core.MultivaluedHashMap<String, String> request) {
			form("formDelimitedExplode", request);
		}

		@Override
		public void formOptional(javax.ws.rs.core.MultivaluedHashMap<String, String> request) {
			form("formOptional", request);
		}
	}

	private class Multipart implements com.example.service.MultipartApiService {

		@Override
		public void multipartParts(com.example.model.MultipartPartsRequest.MultipartFormData request) {
			java.util.Map<String, Object> body = received();
			put(body, "text", request.getText());
			put(body, "nullableText", request.getNullableText());
			put(body, "json", request.getJson());
			put(body, "nullableJson", request.getNullableJson());
			if (request.getFile() != null) {
				body.put("file", file(request.getFile().getValue()));
			}
			java.util.Map<String, Object> received = received();
			received.put("body", body);
			record("multipartParts", received);
		}

		@Override
		public void multipartFiles(com.example.model.MultipartFilesRequest.MultipartFormData request) {
			java.util.Map<String, Object> body = received();
			if (request.getPhoto() != null) {
				body.put("photo", file(request.getPhoto().getValue()));
			}
			if (request.getThumbnails() != null) {
				java.util.List<Object> thumbnails = new java.util.ArrayList<>();
				for (com.example.model.MultipartFilesRequest.MultipartFormData.ThumbnailsPart thumbnail : request.getThumbnails()) {
					thumbnails.add(file(thumbnail.getValue()));
				}
				body.put("thumbnails", thumbnails);
			}
			java.util.Map<String, Object> received = received();
			received.put("body", body);
			record("multipartFiles", received);
		}
	}

	private class Json implements com.example.service.JsonApiService {

		@Override
		public void jsonBody(com.example.model.JsonBody request) {
			java.util.Map<String, Object> received = received();
			put(received, "body", request);
			record("jsonBody", received);
		}
	}

	private class Body implements com.example.service.BodyApiService {

		@Override
		public void bodyArray(java.util.List<com.example.model.QueryObject> request) {
			java.util.Map<String, Object> received = received();
			put(received, "body", request);
			record("bodyArray", received);
		}

		@Override
		public void bodyText(String request) {
			java.util.Map<String, Object> received = received();
			put(received, "body", request);
			record("bodyText", received);
		}

		@Override
		public void bodyBinary(byte[] request) {
			java.util.Map<String, Object> received = received();
			put(received, "body", request);
			record("bodyBinary", received);
		}

		@Override
		public void bodyVariants(com.example.model.VariantBody request) {
			java.util.Map<String, Object> received = received();
			put(received, "body", request);
			record("bodyVariants", received);
		}

		@Override
		public void bodySharedJson(com.example.model.SharedBody request) {
			java.util.Map<String, Object> received = received();
			put(received, "body", request);
			record("bodySharedJson", received);
		}

		@Override
		public void bodySharedForm(javax.ws.rs.core.MultivaluedHashMap<String, String> request) {
			java.util.Map<String, Object> received = received();
			put(received, "body", request);
			record("bodySharedForm", received);
		}
	}

	private class Response implements com.example.service.ResponseApiService {

		@Override
		public com.example.model.ResponseObject responseJson() {
			record("responseJson");
			return responseObject();
		}

		@Override
		public void responseNone() {
			record("responseNone");
		}

		@Override
		public com.example.model.JsonBody responseNullable() {
			record("responseNullable");
			return new com.example.model.JsonBody().name("n").nullableName(null);
		}

		@Override
		public java.util.List<com.example.model.ResponseObject> responseArray() {
			record("responseArray");
			return java.util.Arrays.asList(responseObject(), otherResponseObject());
		}

		@Override
		public ResponseHeadersDefaultResponse responseHeaders() {
			record("responseHeaders");
			return new ResponseHeadersDefaultResponse(responseObject()).xTotalCount(42).xNote("a note");
		}

		@Override
		public ResponseHeaderTypesDefaultResponse responseHeaderTypes() {
			record("responseHeaderTypes");
			return new ResponseHeaderTypesDefaultResponse(responseObject(), 3).xIds(java.util.Arrays.asList(1, 2));
		}

		@Override
		public com.example.model.ResponseObject responseError() throws ResponseError400Exception {
			record("responseError");
			if ("response-error-failure".equals(currentCase())) {
				throw new ResponseError400Exception(new com.example.model.ErrorObject().message("too many")).xErrorCode("E_LIMIT");
			}
			return responseObject();
		}
	}

	private class Security implements com.example.service.SecurityApiService {

		@Override
		public void securityApiKeyHeader() {
			record("securityApiKeyHeader");
		}

		@Override
		public void securityApiKeyQuery() {
			record("securityApiKeyQuery");
		}

		@Override
		public void securityBearer() {
			record("securityBearer");
		}

		@Override
		public void securityBasic() {
			record("securityBasic");
		}

		@Override
		public void securityAlternatives() {
			record("securityAlternatives");
		}

		@Override
		public void securityCombined() {
			record("securityCombined");
		}

		@Override
		public void securityOptional() {
			record("securityOptional");
		}
	}
}
