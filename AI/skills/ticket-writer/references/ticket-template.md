# Part 1 template: human-readable ticket

Copy this structure. Remove placeholder text. Keep every heading, in this order. The scenarios are always the last section of Part 1, after the open questions.

```
Issue type: Story
Summary: <verb-led, under 100 characters>

## Description
<Two to four sentences: who needs what, and why.>

## Acceptance criteria
- [ ] AC-1: <testable statement> (Scenario 1)
- [ ] AC-2: <testable statement> (Scenario 2)
- [ ] AC-3: <testable statement> (Scenario 3)

## Dev notes
- Suggested approach: <guidance>
- Affected components: <list>
- Dependencies: <services, libraries, tickets>
- Data or API changes: <list, or "none">
- Risks: <list, or "none identified">

## QA notes
- Test data: <what is needed>
- Environments: <where to test>
- Regression areas: <existing behavior that could break>
- Edge cases beyond the scenarios: <list>
- Non-functional checks: <performance, security, accessibility, or "none">

## Assumptions
- <assumption>

## Open questions
- <question, or "none">

## Scenarios

### Scenario 1: <short title> (main flow)
Given <starting context>
And <additional context, if needed>
When <one triggering action or event>
Then <observable outcome>
And <additional outcome, if needed>

### Scenario 2: <short title> (alternative flow)
Given ...
When ...
Then ...

### Scenario 3: <short title> (error case)
Given ...
When ...
Then ...
```

## Writing rules

- One `When` per scenario. If you need two, split the scenario.
- `Then` describes what a user or system can observe, not how it is built.
- Acceptance criteria are pass or fail. Avoid words like "fast" or "easy" unless they come with a number.
- Dev notes guide. They never add requirements that are not in the scenarios or criteria.
