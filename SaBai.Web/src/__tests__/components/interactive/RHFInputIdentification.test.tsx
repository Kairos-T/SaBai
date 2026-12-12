import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormProvider, useForm } from 'react-hook-form';
import { RHFInput } from '@/components/interactive/RHF/RHFInput';

function Form() {
  const methods = useForm({ defaultValues: { identificationNumber: '' } });
  return <FormProvider {...methods}><RHFInput name="identificationNumber" label="Identification number" type="text" digitsOnly placeholder="100123456" /></FormProvider>;
}

it('accepts only digits, warns immediately, and keeps leading zeros', async () => {
  const user = userEvent.setup();
  render(<Form />);
  const input = screen.getByLabelText('Identification number');
  expect(input).toHaveAttribute('placeholder', '100123456');
  expect(input).toHaveAttribute('inputmode', 'numeric');
  await user.type(input, 'NIL');
  expect(input).toHaveValue('');
  expect(screen.getByRole('status')).toHaveTextContent('Use numbers only');
  await user.type(input, '001234');
  expect(input).toHaveValue('001234');
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  await user.paste('A-5');
  expect(input).toHaveValue('0012345');
  expect(screen.getByRole('status')).toHaveTextContent('Use numbers only');
});
