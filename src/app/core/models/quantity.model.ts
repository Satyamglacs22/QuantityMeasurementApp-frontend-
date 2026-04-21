export type MeasurementType = 'Length' | 'Weight' | 'Volume' | 'Temperature';

export interface QuantityDTO {
  value: number;
  unitName: string;
  measurementType: MeasurementType;
}

export interface ConvertRequest {
  thisQuantityDTO: QuantityDTO;
  targetUnit: string;
}

export interface ArithmeticRequest {
  thisQuantityDTO: QuantityDTO;
  thatQuantityDTO: QuantityDTO;
  targetUnit: string;
}

export interface QuantityInputRequest {
  thisQuantityDTO: QuantityDTO;
  thatQuantityDTO: QuantityDTO;
}

export interface QuantityMeasurementResponse {
  thisValue: number;
  thisUnit: string;
  thisMeasurementType: string;
  thatValue: number;
  thatUnit: string;
  thatMeasurementType: string;
  operation: string;
  resultString: string;
  resultValue: number;
  resultUnit: string;
  resultMeasurementType: string;
  errorMessage: string;
  isError: boolean;
}

// Unit maps matching the backend enums exactly
export const UNITS: Record<MeasurementType, string[]> = {
  Length:      ['Feet', 'Inch', 'Yard', 'Centimeter'],
  Weight:      ['Kilogram', 'Gram', 'Pound'],
  Volume:      ['Litre', 'Millilitre', 'Gallon'],
  Temperature: ['Celsius', 'Fahrenheit', 'Kelvin']
};

export const MEASUREMENT_TYPES: MeasurementType[] = ['Length', 'Weight', 'Volume', 'Temperature'];

export const OPERATION_TYPES = ['Add', 'Subtract', 'Divide', 'Compare', 'Convert'] as const;
export type OperationType = typeof OPERATION_TYPES[number];
