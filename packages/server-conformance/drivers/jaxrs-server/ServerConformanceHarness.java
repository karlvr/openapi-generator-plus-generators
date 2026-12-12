package com.example.conformance;

/**
 * The shared scaffold of the server conformance implementations for a generated JAX-RS server.
 *
 * <p>A subclass implements the generated service interfaces of one suite. Each method records what
 * it received with {@link #record}, and returns the response that the current case needs. The
 * harness runs the generated application in CXF, with each generated resource calling the subclass's
 * services. It also serves the control endpoints, which tell the harness the current case and
 * report what the implementation received.</p>
 *
 * <p>Start a subclass from its <code>main</code> with {@link #serve}.</p>
 */
public abstract class ServerConformanceHarness {

	/** The path that the generated API serves under. */
	private static final String BASE_PATH = "/api/v1";

	/** The path of the control endpoints. */
	private static final String CONTROL_PATH = "/__conformance";

	/** Writes the reports, with the same settings as the generated JSON provider. */
	private static final com.fasterxml.jackson.databind.ObjectMapper MAPPER = new com.example.providers.ApiJaxbJsonProvider() {
		com.fasterxml.jackson.databind.ObjectMapper mapper() {
			return createMapper();
		}
	}.mapper();

	/** The calls of each case, by case id, in the order that the suite announced the cases. */
	private final java.util.Map<String, java.util.List<java.util.Map<String, Object>>> results = new java.util.LinkedHashMap<>();

	/** The case that the suite announced last. Calls before the first announcement record against an empty id. */
	private volatile String currentCase = "";

	/**
	 * Returns the generated service implementations that the generated resources call. The harness
	 * gives each resource the service whose type its <code>delegate</code> field declares.
	 */
	protected abstract java.util.List<Object> services();

	/** Returns the id of the current case. */
	protected String currentCase() {
		return currentCase;
	}

	/** Records that the implementation of <code>operation</code> received <code>received</code>. */
	protected synchronized void record(String operation, java.util.Map<String, Object> received) {
		java.util.Map<String, Object> call = new java.util.LinkedHashMap<>();
		call.put("operation", operation);
		call.put("received", received);
		results.computeIfAbsent(currentCase, id -> new java.util.ArrayList<>()).add(call);
	}

	/** Records that the implementation of <code>operation</code> received nothing. */
	protected void record(String operation) {
		record(operation, new java.util.LinkedHashMap<>());
	}

	/** Returns a new map of received values, which keeps the order that a caller puts them in. */
	protected static java.util.Map<String, Object> received() {
		return new java.util.LinkedHashMap<>();
	}

	/**
	 * Puts <code>value</code> into <code>received</code> as JSON, unless it is <code>null</code>.
	 * A <code>null</code> value means that the request did not give it, so it stays absent. An
	 * empty <code>Optional</code> means that the request gave null.
	 */
	protected static void put(java.util.Map<String, Object> received, String name, Object value) {
		if (value != null) {
			received.put(name, json(value));
		}
	}

	/** Returns <code>value</code> as JSON, written with the settings of the generated JSON provider. */
	protected static com.fasterxml.jackson.databind.JsonNode json(Object value) {
		return MAPPER.valueToTree(value);
	}

	/** Returns the report of a file part with <code>content</code>. */
	protected static java.util.Map<String, Object> file(byte[] content) {
		java.util.Map<String, Object> result = new java.util.LinkedHashMap<>();
		result.put("content", java.util.Base64.getEncoder().encodeToString(content));
		return result;
	}

	/** Starts the generated application with this implementation on <code>port</code>, and returns when it serves. */
	protected void serve(int port) throws Exception {
		com.example.app.RestApplication application = new com.example.app.RestApplication();
		for (java.lang.reflect.Field field : com.example.app.AbstractRestApplication.class.getDeclaredFields()) {
			if (field.getType().isInterface() && field.getType().getPackage().getName().equals("com.example")) {
				field.setAccessible(true);
				field.set(application, resource(field.getType()));
			}
		}

		java.util.List<Object> providers = new java.util.ArrayList<>();
		for (Class<?> providerClass : application.getClasses()) {
			providers.add(providerClass.getDeclaredConstructor().newInstance());
		}

		org.apache.cxf.jaxrs.JAXRSServerFactoryBean api = new org.apache.cxf.jaxrs.JAXRSServerFactoryBean();
		api.setAddress("http://127.0.0.1:" + port + BASE_PATH);
		api.setServiceBeans(new java.util.ArrayList<>(application.getSingletons()));
		api.setProviders(providers);
		api.create();

		org.apache.cxf.jaxrs.JAXRSServerFactoryBean control = new org.apache.cxf.jaxrs.JAXRSServerFactoryBean();
		control.setAddress("http://127.0.0.1:" + port + CONTROL_PATH);
		control.setServiceBeans(java.util.Collections.singletonList(new Control()));
		control.create();
	}

	/** Returns the generated resource that implements <code>api</code>, calling the service that it needs. */
	private Object resource(Class<?> api) throws Exception {
		Class<?> implementation = Class.forName("com.example.impl." + api.getSimpleName() + "Impl");
		Object resource = implementation.getDeclaredConstructor().newInstance();
		java.lang.reflect.Field delegate = implementation.getDeclaredField("delegate");
		for (Object service : services()) {
			if (delegate.getType().isInstance(service)) {
				delegate.setAccessible(true);
				delegate.set(resource, service);
				return resource;
			}
		}
		throw new IllegalStateException("The implementation has no service for " + api.getName());
	}

	/** The control endpoints that the suite calls. */
	@javax.ws.rs.Path("")
	public class Control {

		@javax.ws.rs.POST
		@javax.ws.rs.Path("/case")
		@javax.ws.rs.Consumes("*/*")
		public void announce(String id) {
			synchronized (ServerConformanceHarness.this) {
				currentCase = id;
				results.computeIfAbsent(id, key -> new java.util.ArrayList<>());
			}
		}

		@javax.ws.rs.GET
		@javax.ws.rs.Path("/results")
		@javax.ws.rs.Produces("application/json")
		public String results() throws com.fasterxml.jackson.core.JsonProcessingException {
			synchronized (ServerConformanceHarness.this) {
				java.util.List<Object> cases = new java.util.ArrayList<>();
				for (java.util.Map.Entry<String, java.util.List<java.util.Map<String, Object>>> entry : results.entrySet()) {
					java.util.Map<String, Object> result = new java.util.LinkedHashMap<>();
					result.put("id", entry.getKey());
					result.put("calls", entry.getValue());
					cases.add(result);
				}
				return MAPPER.writeValueAsString(java.util.Collections.singletonMap("cases", cases));
			}
		}
	}
}
