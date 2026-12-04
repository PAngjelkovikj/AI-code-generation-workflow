# Example ticket

Input from the user: "Users who forgot their password need to reset it by email. Node.js with Express, PostgreSQL. Reset links should expire."

After clarifying questions, the user answered: links expire after 30 minutes, passwords need at least 8 characters, and unknown emails must not reveal whether an account exists.

---

## Part 1: Human-readable ticket

Issue type: Story
Summary: Allow users to reset their password by email

## Description
Users who forgot their password need a secure way to regain access. They request a reset link by email and use it to choose a new password.

## Acceptance criteria
- [ ] AC-1: A registered email receives exactly one reset link per request (Scenario 1)
- [ ] AC-2: The confirmation message is identical for known and unknown emails (Scenarios 1, 2)
- [ ] AC-3: A reset link works only once and only within 30 minutes of issue (Scenarios 3, 4)
- [ ] AC-4: Passwords shorter than 8 characters are rejected with a clear message (Scenario 5)
- [ ] AC-5: A successful reset updates the stored password hash (Scenario 3)

## Dev notes
- Suggested approach: store a hashed reset token with an expiry timestamp; compare using the hash of the submitted token.
- Affected components: auth routes, user model, email service.
- Dependencies: existing email service.
- Data or API changes: new table `password_reset_tokens`; two new endpoints.
- Risks: email delivery delays can make links expire before use.

## QA notes
- Test data: one registered account, one unknown email.
- Environments: staging with a test mail inbox.
- Regression areas: login, registration.
- Edge cases beyond the scenarios: requesting several links in a row (only the latest should work).
- Non-functional checks: timing of responses should not reveal whether an email exists.

## Assumptions
- The existing email service can send transactional emails.

## Open questions
- None

## Scenarios

### Scenario 1: Request a reset link (main flow)
Given a registered user with the email "ana@example.com"
When they submit that email on the reset request form
Then a reset link is sent to that email
And the page shows a neutral confirmation message

### Scenario 2: Request with an unknown email (alternative flow)
Given no account exists for "ghost@example.com"
When someone submits that email on the reset request form
Then no email is sent
And the page shows the same neutral confirmation message as in Scenario 1

### Scenario 3: Set a new password with a valid link (main flow)
Given a reset link issued less than 30 minutes ago
When the user submits a new password of at least 8 characters
Then the password is updated
And the link can no longer be used

### Scenario 4: Use an expired link (error case)
Given a reset link issued more than 30 minutes ago
When the user opens the link
Then the user sees a message that the link has expired
And can request a new link

### Scenario 5: Password too short (error case)
Given a reset link that is still valid
When the user submits a new password shorter than 8 characters
Then the password is not changed
And the user sees a message explaining the minimum length

---

## Part 2: AI-readable spec

```yaml
spec_version: "1.0"
ticket:
  id: TBD
  title: Allow users to reset their password by email
  type: story

goal: A user who forgot their password can set a new one through a time-limited emailed link.

context:
  background: Existing Express API with email and password login. No password recovery exists.
  stack:
    language: JavaScript (Node.js)
    framework: Express
    other: PostgreSQL, existing email service module
  conventions: none

scope:
  in_scope:
    - Request reset link endpoint
    - Confirm reset endpoint
    - Token storage and expiry
  out_of_scope:
    - Frontend pages
    - Changing the email provider

requirements:
  - id: REQ-1
    statement: The system must send a reset link to a registered email when a reset is requested.
    priority: must
    covers: [AC-1, SC-1]
  - id: REQ-2
    statement: The system must return the same response for known and unknown emails.
    priority: must
    covers: [AC-2, SC-2]
  - id: REQ-3
    statement: A reset token must be valid for 30 minutes and usable once.
    priority: must
    covers: [AC-3, SC-3, SC-4]
  - id: REQ-4
    statement: The system must reject new passwords shorter than 8 characters.
    priority: must
    covers: [AC-4, SC-5]
  - id: REQ-5
    statement: A successful reset must update the stored password hash and invalidate the token.
    priority: must
    covers: [AC-5, SC-3]

interfaces:
  - name: POST /auth/password-reset/request
    kind: http
    input:
      email: string, valid email format
    output:
      success: 200 with {"message": "If the account exists, an email was sent."}
      errors:
        - condition: malformed email
          result: 400 with {"error": "invalid_email"}
  - name: POST /auth/password-reset/confirm
    kind: http
    input:
      token: string
      newPassword: string, minimum 8 characters
    output:
      success: 200 with {"message": "Password updated."}
      errors:
        - condition: token expired or already used
          result: 410 with {"error": "token_expired"}
        - condition: password shorter than 8 characters
          result: 422 with {"error": "password_too_short"}

data_model:
  - entity: password_reset_tokens
    fields:
      id: uuid, primary key
      user_id: uuid, foreign key to users
      token_hash: text, not null
      expires_at: timestamptz, not null
      used_at: timestamptz, nullable
    changes: new

behavior:
  rules:
    - Store only a hash of the token, never the raw token.
    - A new request invalidates earlier unused tokens for the same user.
    - Token lifetime is 30 minutes from creation.
  edge_cases:
    - case: reset requested multiple times
      expected: only the most recent token is valid
  error_handling: Return the documented error shapes; log failures without including tokens or passwords.

non_functional:
  performance: none
  security: Response time for known and unknown emails must not differ in a way that reveals account existence.
  other: none

tests:
  - id: T-1
    scenario: SC-1
    type: integration
    given: a registered user
    when: POST /auth/password-reset/request with their email
    then: status 200 and one email is sent
  - id: T-2
    scenario: SC-2
    type: integration
    given: no account for the email
    when: POST /auth/password-reset/request with that email
    then: status 200, identical body to T-1, no email sent
  - id: T-3
    scenario: SC-3
    type: integration
    given: a valid token
    when: POST /auth/password-reset/confirm with a valid new password
    then: status 200, password hash updated, token marked used
  - id: T-4
    scenario: SC-4
    type: integration
    given: a token older than 30 minutes
    when: POST /auth/password-reset/confirm
    then: status 410
  - id: T-5
    scenario: SC-5
    type: unit
    given: a valid token
    when: confirm with a 7-character password
    then: status 422 and password unchanged

deliverables:
  files:
    - path: src/routes/passwordReset.js
      action: create
      purpose: Express routes for request and confirm
    - path: migrations/create_password_reset_tokens.sql
      action: create
      purpose: Creates the tokens table
  documentation:
    - API documentation for both endpoints

constraints:
  must_not:
    - Log or store raw tokens or passwords
    - Reveal whether an email is registered
  assumptions:
    - Existing email service can send transactional emails

open_questions: []
```
