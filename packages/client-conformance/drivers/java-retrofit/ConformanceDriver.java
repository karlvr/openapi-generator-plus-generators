package com.example;

import java.nio.charset.Charset;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

/**
 * The conformance driver for the java-retrofit-client generator.
 *
 * The suite copies this file into the generated project, so the project's own
 * compiler checks it against the generated types. A signature change that a
 * caller cannot write then fails the build.
 *
 * The driver only makes calls. It reports what each call produced, and the suite
 * asserts on that, and on what a recording server received.
 *
 * Run it as: java -cp ... com.example.ConformanceDriver <baseUrl> <resultsPath>
 */
public class ConformanceDriver extends ConformanceHarness {

	private static final String WHEN = "2020-01-02T03:04:05.678Z";
	private static final String DAY = "2020-01-02";
	private static final String PATH_SEGMENT = "a b/c?d#e&f+g%h:i@j";
	private static final String QUERY_VALUE = "a b+c&d=e%f#g";
	private static final String TEXT_BODY = "plain \"text\" body";
	private static final String BINARY_BODY = "binary content";
	private static final String PHOTO = "photo content";
	private static final String[] THUMBNAILS = { "thumbnail one", "thumbnail two" };
	private static final String VARIANT_JSON_NAME = "json name";

	public static void main(String[] args) throws Exception {
		new ConformanceDriver(args[0], args[1]).drive();
	}

	private ConformanceDriver(String baseUrl, String resultsPath) {
		super(baseUrl, resultsPath);
	}

	/**
	 * The photo and the thumbnails of the multipart file cases. The client has no way to give a
	 * binary part a filename, so the files have none.
	 */
	private static com.example.model.MultipartFilesRequest.MultipartFormData files() {
		java.util.List<com.example.model.MultipartFilesRequest.MultipartFormData.ThumbnailsPart> thumbnails = new ArrayList<>();
		for (String thumbnail : THUMBNAILS) {
			thumbnails.add(new com.example.model.MultipartFilesRequest.MultipartFormData.ThumbnailsPart()
				.value(thumbnail.getBytes(Charset.forName("UTF-8"))));
		}
		return new com.example.model.MultipartFilesRequest.MultipartFormData()
			.photo(new com.example.model.MultipartFilesRequest.MultipartFormData.PhotoPart()
				.value(PHOTO.getBytes(Charset.forName("UTF-8"))))
			.thumbnails(thumbnails);
	}

	private com.example.model.QueryObject anObject() {
		return new com.example.model.QueryObject()
			.name("x")
			.count(1)
			.when(OffsetDateTime.parse(WHEN));
	}

	/**
	 * A second object, so a case that sends more than one object can tell them apart.
	 * The driver passes its arguments by position, so two equal objects would hide a
	 * call that passes them in the wrong order.
	 */
	private com.example.model.QueryObject anotherObject() {
		return new com.example.model.QueryObject()
			.name("y")
			.count(2)
			.when(OffsetDateTime.parse(WHEN));
	}

	/** A joined style writes every property into one value, so it needs values that no style has to encode. */
	private com.example.model.QueryObject aPlainObject() {
		return new com.example.model.QueryObject().name("x").count(1);
	}

	/**
	 * How the driver reports one nullable property: "absent" when the model carries
	 * no value, "null" when it carries a null, and the value as text otherwise.
	 *
	 * A model holds a null and an absent property differently in each language, and
	 * neither survives a plain serialisation. So the driver names the state itself.
	 */
	private static String state(Optional<?> value) {
		if (value == null) {
			return "absent";
		}
		return value.isPresent() ? String.valueOf(value.get()) : "null";
	}

	/**
	 * How the driver reports the documented headers of a response: each value as text,
	 * or "absent" where the client exposes none.
	 *
	 * The report carries the name of the model too, so a case can also see that the body
	 * still arrived.
	 */
	private Map<String, Object> headerStates(String name, String totalCount, String note) {
		Map<String, Object> states = new LinkedHashMap<>();
		states.put("name", name);
		states.put("totalCount", totalCount != null ? totalCount : "absent");
		states.put("note", note != null ? note : "absent");
		return states;
	}

	/** The state of every property of a nullable response model. */
	private Map<String, Object> statesOf(com.example.model.JsonBody body) {
		Map<String, Object> states = new LinkedHashMap<>();
		states.put("name", body.getName());
		states.put("nullableName", state(body.getNullableName()));
		states.put("nullableCount", state(body.getNullableCount()));
		states.put("nullableWhen", state(body.getNullableWhen()));
		states.put("nullableChild", state(body.getNullableChild()));
		states.put("nullableList", state(body.getNullableList()));
		return states;
	}

	/**
	 * How the driver reports the header of a documented failure response: the value as text,
	 * or "absent" where the client exposes none.
	 */
	private Map<String, Object> errorHeaderStates(String errorCode) {
		Map<String, Object> states = new LinkedHashMap<>();
		states.put("errorCode", errorCode != null ? errorCode : "absent");
		return states;
	}

	/**
	 * How the driver reports the typed headers of a response: each value as text, or "absent"
	 * where the client exposes none.
	 *
	 * Retrofit gives each header as the text that the response carries, so a list arrives as
	 * one text, not as its elements.
	 */
	private Map<String, Object> headerTypeStates(String name, String ids, String count) {
		Map<String, Object> states = new LinkedHashMap<>();
		states.put("name", name);
		states.put("ids", ids != null ? ids : "absent");
		states.put("count", count != null ? count : "absent");
		return states;
	}

	@Override
	protected void run() throws Exception {
		retrofit2.Retrofit retrofit = retrofit();

		QueryApi query = retrofit.create(QueryApi.class);
		FormApi form = retrofit.create(FormApi.class);
		MultipartApi multipart = retrofit.create(MultipartApi.class);
		JsonApi json = retrofit.create(JsonApi.class);
		ResponseApi response = retrofit.create(ResponseApi.class);
		BodyApi bodyApi = retrofit.create(BodyApi.class);
		SecurityApi security = retrofit.create(SecurityApi.class);
		RootApi root = retrofit.create(RootApi.class);

		startCase("query-scalars-values");
		call(() -> query.queryScalars("hello world", 42, 1.5, false, OffsetDateTime.parse(WHEN), LocalDate.parse(DAY)).execute());

		startCase("query-scalars-absent");
		call(() -> query.queryScalars(null, null, null, null, null, null).execute());

		startCase("query-scalars-empty-string");
		call(() -> query.queryScalars("", null, null, null, null, null).execute());

		startCase("query-arrays-form");
		call(() -> query.queryArrays(
			Arrays.asList("a", "b"),
			new com.example.support.NoExplodeList<>(Arrays.asList("c", "d")),
			null,
			null,
			Arrays.asList(OffsetDateTime.parse(WHEN), OffsetDateTime.parse(WHEN))).execute());

		startCase("query-arrays-delimited");
		call(() -> query.queryArrays(null, null, new com.example.support.NoExplodeList<>(Arrays.asList("a", "b")), new com.example.support.NoExplodeList<>(Arrays.asList("c", "d")), null).execute());

		startCase("query-arrays-empty");
		call(() -> query.queryArrays(
			new ArrayList<>(),
			new com.example.support.NoExplodeList<>(new ArrayList<>()),
			null,
			null,
			new ArrayList<>()).execute());

		startCase("query-objects-values");
		call(() -> query.queryObjects(anObject(), aPlainObject(), anotherObject()).execute());

		startCase("joined-values-encoded-once");
		call(() -> query.queryArrays(
			Arrays.asList("a b"),
			new com.example.support.NoExplodeList<>(Arrays.asList("a b")),
			null,
			null,
			null).execute());
		call(() -> query.queryObjects(
			null,
			new com.example.model.QueryObject().name("a b").when(OffsetDateTime.parse(WHEN)),
			null).execute());

		startCase("query-headers-values");
		call(() -> query.queryHeaders("hello", new com.example.support.NoExplodeList<>(Arrays.asList(1, 2))).execute());

		startCase("query-cookies-values");
		/* Retrofit has no cookie parameter annotation, so the generated method takes none */
		call(() -> query.queryCookies().execute());

		startCase("query-required-values");
		call(() -> query.queryRequired("needed value", null, "needed header").execute());

		startCase("query-reserved-value");
		call(() -> query.queryScalars(QUERY_VALUE, null, null, null, null, null).execute());

		startCase("query-path-segment");
		call(() -> query.queryPathSegment(PATH_SEGMENT).execute());

		startCase("query-delimited-numbers");
		call(() -> query.queryDelimited(
			new com.example.support.NoExplodeList<>(Arrays.asList(1, 2)),
			new com.example.support.NoExplodeList<>(Arrays.asList(3, 4)),
			new com.example.support.NoExplodeList<>(Arrays.asList(5, 6))).execute());

		startCase("path-root");
		call(() -> root.root().execute());

		startCase("form-scalars-values");
		call(() -> form.formScalars(new com.example.model.FormScalarsRequest()
			.str("a")
			.num(1)
			.flag(false)
			.when(OffsetDateTime.parse(WHEN))).execute());

		startCase("form-scalars-null");
		call(() -> {
			com.example.model.FormScalarsRequest request = new com.example.model.FormScalarsRequest();
			request.setNullableStr(Optional.empty());
			request.setNullableNum(Optional.empty());
			request.setNullableFlag(Optional.empty());
			request.setNullableWhen(Optional.empty());
			return form.formScalars(request).execute();
		});

		startCase("form-scalars-absent");
		call(() -> form.formScalars(new com.example.model.FormScalarsRequest()).execute());

		startCase("form-arrays-values");
		call(() -> form.formArrays(new com.example.model.FormArraysRequest()
			.strs(Arrays.asList("a", "b"))
			.pipeStrs(Arrays.asList("c", "d"))).execute());

		startCase("form-arrays-null");
		call(() -> {
			com.example.model.FormArraysRequest request = new com.example.model.FormArraysRequest();
			request.setNullableStrs(Optional.empty());
			request.setNullablePipeStrs(Optional.empty());
			return form.formArrays(request).execute();
		});

		startCase("form-objects-values");
		call(() -> form.formObjects(new com.example.model.FormObjectsRequest()
			.obj(aPlainObject())
			.explodeObj(anObject())
			.deepObj(anotherObject())).execute());

		startCase("form-objects-null");
		call(() -> {
			com.example.model.FormObjectsRequest request = new com.example.model.FormObjectsRequest();
			request.setNullableObj(Optional.empty());
			request.setNullableExplodeObj(Optional.empty());
			request.setNullableDeepObj(Optional.empty());
			return form.formObjects(request).execute();
		});

		startCase("form-arrays-delimited-explode");
		call(() -> form.formDelimitedExplode(new com.example.model.FormDelimitedExplodeRequest()
			.pipeStrs(Arrays.asList("a", "b"))
			.spaceStrs(Arrays.asList("c", "d"))).execute());

		startCase("form-optional-absent");
		call(() -> form.formOptional(null).execute());

		startCase("multipart-values");
		call(() -> multipart.multipartParts(new com.example.model.MultipartPartsRequest.MultipartFormData()
			.text("a")
			.json(anObject())
			.file(new com.example.model.MultipartPartsRequest.MultipartFormData.FilePart()
				.value("file content".getBytes(Charset.forName("UTF-8"))))).execute());

		startCase("multipart-json-content-type");
		call(() -> multipart.multipartParts(new com.example.model.MultipartPartsRequest.MultipartFormData()
			.json(anObject())).execute());

		startCase("multipart-null");
		call(() -> {
			com.example.model.MultipartPartsRequest.MultipartFormData request =
				new com.example.model.MultipartPartsRequest.MultipartFormData();
			request.setNullableText(Optional.empty());
			request.setNullableJson(Optional.empty());
			request.setNullableFile(Optional.empty());
			return multipart.multipartParts(request).execute();
		});

		startCase("multipart-file-content-type");
		call(() -> multipart.multipartFiles(files()).execute());

		startCase("multipart-file-filename");
		call(() -> multipart.multipartFiles(files()).execute());

		startCase("multipart-file-without-filename");
		call(() -> multipart.multipartFiles(files()).execute());

		startCase("json-null-properties");
		call(() -> {
			com.example.model.JsonBody body = new com.example.model.JsonBody().name("n");
			body.setNullableName(Optional.empty());
			body.setNullableCount(Optional.empty());
			body.setNullableWhen(Optional.empty());
			body.setNullableChild(Optional.empty());
			body.setNullableList(Optional.empty());
			return json.jsonBody(body).execute();
		});

		startCase("json-absent-properties");
		call(() -> json.jsonBody(new com.example.model.JsonBody().name("n")).execute());

		startCase("body-array");
		call(() -> bodyApi.bodyArray(Arrays.asList(anObject(), anotherObject())).execute());

		startCase("body-text");
		call(() -> bodyApi.bodyText(TEXT_BODY).execute());

		startCase("body-binary");
		call(() -> bodyApi.bodyBinary(BINARY_BODY.getBytes(Charset.forName("UTF-8"))).execute());

		startCase("body-variant-json");
		call(() -> bodyApi.bodyVariants(new com.example.model.VariantBody().name(VARIANT_JSON_NAME)).execute());

		startCase("body-shared-model");
		call(() -> bodyApi.bodySharedJson(new com.example.model.SharedBody()
			.name("j")
			.tags(Arrays.asList("a", "b"))).execute());
		call(() -> bodyApi.bodySharedForm(new com.example.model.SharedBody()
			.name("f")
			.tags(Arrays.asList("c", "d"))).execute());

		startCase("response-json");
		call(() -> response.responseJson().execute());

		startCase("response-content-type-charset");
		call(() -> response.responseJson().execute());

		startCase("response-unknown-property");
		call(() -> response.responseJson().execute());

		startCase("response-array");
		call(() -> response.responseArray().execute());

		startCase("response-null-properties");
		call(() -> response.responseNullable().execute(), httpResponse -> statesOf((com.example.model.JsonBody) httpResponse.body()));

		startCase("response-headers");
		/* Retrofit gives the whole response, so a caller can read a header that the spec declares */
		call(() -> response.responseHeaders().execute(), httpResponse -> headerStates(
			((com.example.model.ResponseObject) httpResponse.body()).getName(),
			httpResponse.headers().get("X-Total-Count"),
			httpResponse.headers().get("X-Note")));

		startCase("response-empty-body");
		call(() -> response.responseJson().execute());

		startCase("response-no-content-type");
		call(() -> response.responseJson().execute());

		startCase("response-none");
		call(() -> response.responseNone().execute());

		startCase("response-error");
		call(() -> response.responseError().execute());

		startCase("response-error-body");
		call(() -> response.responseError().execute());

		startCase("response-error-headers");
		/* Retrofit gives the whole response, so a caller reads a header of a failure too */
		callReading(() -> response.responseError().execute(),
			httpResponse -> errorHeaderStates(httpResponse.headers().get("X-Error-Code")));

		startCase("response-header-list");
		call(() -> response.responseHeaderTypes().execute(), httpResponse -> headerTypeStates(
			((com.example.model.ResponseObject) httpResponse.body()).getName(),
			httpResponse.headers().get("X-Ids"),
			httpResponse.headers().get("X-Count")));

		startCase("response-header-required-absent");
		call(() -> response.responseHeaderTypes().execute());

		startCase("response-header-unparseable");
		call(() -> response.responseHeaderTypes().execute());

		startCase("response-undocumented-status");
		call(() -> response.responseJson().execute());

		/* Retrofit has no security annotation, so the generated client takes no credential */
		startCase("security-api-key-header");
		call(() -> security.securityApiKeyHeader().execute());

		startCase("security-api-key-query");
		call(() -> security.securityApiKeyQuery().execute());

		startCase("security-bearer");
		call(() -> security.securityBearer().execute());

		startCase("security-basic");
		call(() -> security.securityBasic().execute());

		startCase("security-alternatives");
		call(() -> security.securityAlternatives().execute());

		startCase("security-combined");
		call(() -> security.securityCombined().execute());

		startCase("security-optional");
		call(() -> security.securityOptional().execute());

	}

}
