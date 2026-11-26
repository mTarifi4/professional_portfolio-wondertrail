import { render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FIT_TEXT } from './fitText';
import { useFitText } from './useFitText';

function Fitted({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useFitText(ref, text);
  return <p ref={ref}>{text}</p>;
}

/** Fakes layout: the text is `contentPerCqw` px tall for every 1cqw of font size, in a 40 px box. */
function fakeLayout(contentPerCqw: number) {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(40);
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return parseFloat(this.style.fontSize) * contentPerCqw;
  });
}

describe('useFitText', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the maximum size when the text fits', () => {
    fakeLayout(1);
    render(<Fitted text="Hi" />);
    expect(screen.getByText('Hi').style.fontSize).toBe(`${FIT_TEXT.max}cqw`);
  });

  it('shrinks until the text fits', () => {
    fakeLayout(20);
    render(<Fitted text="A longer line" />);
    expect(screen.getByText('A longer line').style.fontSize).toBe('2cqw');
  });

  it('stops at the floor when the text never fits', () => {
    fakeLayout(100);
    render(<Fitted text="Far too much text" />);
    expect(screen.getByText('Far too much text').style.fontSize).toBe(`${FIT_TEXT.min}cqw`);
  });

  it('keeps normal word wrapping when the text fits', () => {
    fakeLayout(10);
    render(<Fitted text="Fits" />);
    expect(screen.getByText('Fits').style.overflowWrap).toBe('normal');
  });

  it('lets the stylesheet break words anywhere when the text never fits', () => {
    fakeLayout(100);
    render(<Fitted text="Unbreakable" />);
    expect(screen.getByText('Unbreakable').style.overflowWrap).toBe('');
  });

  it('fits again when the text changes', () => {
    fakeLayout(20);
    const { rerender } = render(<Fitted text="Hi" />);
    const element = screen.getByText('Hi');
    element.style.fontSize = '1cqw';
    rerender(<Fitted text="Hello" />);
    expect(element.style.fontSize).toBe('2cqw');
  });
});
