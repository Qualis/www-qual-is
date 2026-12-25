import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import AboutPage from "./page";
import { faqs } from "./faqs";

describe("AboutPage", () => {
  it.each(faqs)(
    "should show the answer to $question when the page loads",
    ({ question, answer }) => {
      render(<AboutPage />);

      expect(screen.getByText(question).nextElementSibling).toHaveTextContent(
        answer
      );
    }
  );
});
