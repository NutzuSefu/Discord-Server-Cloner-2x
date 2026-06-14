const identity = (text: string) => text;

const chalk: any = {
  red: identity,
  blue: identity,
  green: identity,
  yellow: identity,
  white: identity,
  gray: identity,
  bold: identity,
};

export default chalk;
