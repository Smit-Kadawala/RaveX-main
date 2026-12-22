import React from 'react';
import { HelperText, TextInput as PaperTextInput } from 'react-native-paper';
type Props = React.ComponentProps<typeof PaperTextInput> & { errorText?: string };

export function TextInput({ errorText, error, ...props }: Props) {
  const hasError = Boolean(error || errorText);
  return <>{<PaperTextInput {...props} error={hasError} mode="outlined" />}{errorText ? <HelperText type="error">{errorText}</HelperText> : null}</>;
}
export default TextInput;
