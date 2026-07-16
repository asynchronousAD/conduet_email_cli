# Conduet Cold Outreach CLI

A small Node.js command-line tool that creates personalized cold outreach emails for Conduet.

It asks for a contact name, company name, short company description, and preferred tone. It then looks up optional company context, generates an email with OpenAI, and checks that the result follows the challenge rules.

## What it does

- Collects the recipient name, company name, company description, and tone from the terminal
- Calls the company-analysis helper endpoint for extra context
- Uses helper data only when the response is reliable enough
- Falls back to the company description if the helper is unavailable or returns weak data
- Generates the email with the OpenAI SDK
- Checks the generated email for the required writing restrictions
- Makes one retry if the first draft does not pass validation

## Requirements

- Node.js 20 or newer
- An OpenAI API key

## Getting started

Clone the repository and move into the project folder:

```bash
git clone https://github.com/asynchronousAD/conduet_email_cli.git
cd conduet_email_cli
```

Install the dependencies:

```bash
npm install
```

Create a file called `.env` in the project root:

```env
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4o-mini
```

Do not commit `.env` or share your API key.

Run the app:

```bash
npm start
```

## Example

The CLI will ask:

```text
Recipient's first name: Jane
Company name: Riverline Sportsbook
Brief company description: A sportsbook operator with high withdrawal volume, KYC questions, promo eligibility disputes, and periodic support spikes on big game days.
Tone (direct/warm): direct
```

After that, it fetches available company context and prints a generated email in the terminal.

## Testing

Run the validator tests with:

```bash
npm test
```

## Helper-data handling

The company-analysis endpoint is useful, but it is not treated as perfect data.

The app uses helper details only when the returned confidence is `0.60` or higher. If the confidence is low, missing, or invalid, the app writes the email using the company description entered by the user.

If the helper endpoint is unavailable or times out, the app still works. It simply skips helper-based details and continues with the information provided in the CLI.

## Email checks

Before displaying an email, the app checks for:

- Em dashes
- The word `fantastic`
- Sentences beginning with `Furthermore` or `Additionally`
- More than one exclamation mark
- Consecutive sentences that begin with the same word
- Sentences longer than 30 words