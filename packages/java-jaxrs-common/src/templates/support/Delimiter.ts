import { ts } from '@openapi-generator-plus/template-utils'
import { RootContext } from '../types'
import { generatedAnnotation } from '../generatedAnnotation'

/**
 * The annotation that gives the delimiter of a collection parameter that does not explode,
 * when the delimiter is not a comma.
 */
export function delimiter(root: RootContext): string {
	return ts`
package ${root.supportPackage};

/**
 * Gives the text between the items of a {@link ${root.supportPackage}.NoExplodeCollection} parameter,
 * such as {@code "|"} for the {@code pipeDelimited} style. A parameter without this annotation
 * has a comma between its items.
 */
${generatedAnnotation(root)}
@java.lang.annotation.Retention(java.lang.annotation.RetentionPolicy.RUNTIME)
@java.lang.annotation.Target({ java.lang.annotation.ElementType.FIELD, java.lang.annotation.ElementType.METHOD, java.lang.annotation.ElementType.PARAMETER })
public @interface Delimiter {

	/** The text between the items. */
	java.lang.String value();

}
`
}
