---
name: github-comments
description: Post, edit or reply to GitHub issue and pull request comments using gh, including inline review comments and resolving selected threads. Use when the user asks to post feedback or change a comment or review thread on GitHub.
---

# GitHub Comments

Use authenticated `gh` against the requested repository, PR or issue. Use `show-gh-comments` for read-only feedback triage. Run `gh auth status` if authentication is uncertain and report any permission failure.

1. Read the current discussion and identify the target repository, PR or issue number, and any comment or thread IDs. For inline comments, check the current diff and head SHA before writing.
2. Perform only the authorized action. If the user asks for both a reply and resolution, resolve after verifying the reply.
3. Read back the comment and confirm its body and URL. For resolution, verify the expected thread is resolved. If a write times out, check the live discussion before attempting it again.

## Find a review thread

From Bash or PowerShell, load [review-threads.graphql](references/review-threads.graphql) from the skill folder. Replace the placeholders with actual values:

```text
gh api graphql --paginate -F "query=@<skill-dir>/references/review-threads.graphql" -f owner=OWNER -f repo=REPO -F number=PR_NUMBER --jq '.data.repository.pullRequest.reviewThreads.nodes[]'
```

The first comment's `fullDatabaseId` goes in the REST reply endpoint. Keep it as text when constructing the URL. The containing thread's GraphQL `id` goes in the resolution mutation. For editing a reply, get that reply's own ID from the PR's review comments (`gh api --paginate repos/OWNER/REPO/pulls/PR_NUMBER/comments`).

## Post, reply or edit

Write the comment in a UTF-8 file. Use `--body-file` for standalone comments and `-F body=@file` for API writes. Both keep Markdown and multiline text out of shell quoting.

```text
gh pr comment PR_NUMBER --repo OWNER/REPO --body-file "comment.md"
gh issue comment ISSUE_NUMBER --repo OWNER/REPO --body-file "comment.md"
gh api --method POST repos/OWNER/REPO/pulls/PR_NUMBER/comments/ROOT_COMMENT_ID/replies -F "body=@comment.md"
gh api --method PATCH repos/OWNER/REPO/issues/comments/COMMENT_ID -F "body=@comment.md"
gh api --method PATCH repos/OWNER/REPO/pulls/comments/COMMENT_ID -F "body=@comment.md"
```

For a new inline comment or a batch, write a UTF-8 JSON payload, using the current head SHA and paths and lines from the PR diff. `RIGHT` is the new file and `LEFT` is the old file. A `COMMENT` review leaves the approval status alone.

```json
{
  "commit_id": "PR_HEAD_SHA",
  "event": "COMMENT",
  "comments": [
    { "path": "src/example.ts", "line": 42, "side": "RIGHT", "body": "Inline feedback." }
  ]
}
```

```text
gh api --method POST repos/OWNER/REPO/pulls/PR_NUMBER/reviews --input "review.json"
```

Read a posted or edited item with a GET on the matching `issues/comments/COMMENT_ID` or `pulls/comments/COMMENT_ID` endpoint. For a batch, GET `pulls/PR_NUMBER/reviews/REVIEW_ID/comments` under the same repository.

## Resolve a thread

Run only for the thread the user asked to resolve. Re-run the thread query to confirm its state.

```text
gh api graphql -f 'query=mutation($id: ID!) { resolveReviewThread(input: {threadId: $id}) { thread { id isResolved } } }' -f id=THREAD_NODE_ID
```

Report the verified GitHub comment URL and thread status when relevant.
