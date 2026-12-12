#!/usr/bin/env bash
# Selects the workspace packages that a Node CI job tests.
#
# Environment:
#   SELECT          True when the job tests only the packages that the branch changes and the
#                   packages that depend on them. Otherwise the job tests every package.
#   DEFAULT_BRANCH  The branch to compare with when SELECT is true.
#   TEST_GROUP      Optional. The name of a group in .github/test-groups.json. When it is set,
#                   the job tests only the selected packages that are in that group.
#
# Writes tests=run or tests=none to GITHUB_OUTPUT. When the job tests only some packages, it
# writes PNPM_TEST_FILTER to GITHUB_ENV. The test scripts in package.json pass it to pnpm.
set -euo pipefail
export LC_ALL=C

groups_file=.github/test-groups.json

all=$(pnpm ls --recursive --depth -1 --json | jq -r --arg root "$PWD" '.[] | select(.path != $root) | .name' | sort)

if [ "${SELECT:-}" != true ]; then
	echo "Select every package"
	selected=$all
else
	base=$(git merge-base "origin/$DEFAULT_BRANCH" HEAD)
	changed=$(git diff --name-only "$base" HEAD -- . ':(exclude)*.md' ':(exclude).changeset')
	if [ -z "$changed" ]; then
		echo "No changes that need tests"
		selected=
	elif grep -qv '^packages/' <<< "$changed"; then
		echo "Select every package, because files outside packages/ changed:"
		grep -v '^packages/' <<< "$changed"
		selected=$all
	else
		echo "Select the changed packages and the packages that depend on them"
		selected=$(pnpm ls --recursive --depth -1 --json --filter "...[$base]" \
			--changed-files-ignore-pattern '**/*.md' \
			| jq -r --arg root "$PWD" '.[] | select(.path != $root) | .name' | sort)
	fi
fi

if [ -n "${TEST_GROUP:-}" ]; then
	if ! jq -e --arg g "$TEST_GROUP" 'has($g)' "$groups_file" > /dev/null; then
		echo "::error::The test group $TEST_GROUP is not in $groups_file"
		exit 1
	fi
	listed=$(jq -r 'to_entries[] | select(.key != "$comment") | .value[]' "$groups_file" | sort)
	unknown=$(comm -13 <(echo "$all") <(echo "$listed"))
	if [ -n "$unknown" ]; then
		echo "::error::$groups_file names packages that are not in the workspace: $unknown"
		exit 1
	fi
	group=$(jq -r --arg g "$TEST_GROUP" '.[$g][]' "$groups_file" | sort)
	if [ -z "$group" ]; then
		group=$(comm -23 <(echo "$all") <(echo "$listed"))
	fi
	selected=$(comm -12 <(echo "$selected") <(echo "$group"))
fi

if [ -z "$selected" ]; then
	echo "No packages to test"
	echo "tests=none" >> "$GITHUB_OUTPUT"
	exit 0
fi

echo "Test these packages:"
echo "$selected"
echo "tests=run" >> "$GITHUB_OUTPUT"
if [ "$selected" != "$all" ]; then
	echo "PNPM_TEST_FILTER=$(sed 's/^/--filter /' <<< "$selected" | tr '\n' ' ')" >> "$GITHUB_ENV"
fi
