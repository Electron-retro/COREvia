import type { ComponentDef } from '@/lib/corelab-components';

export type ProjectComponent = {
  type: string;
  label: string;
};

export type ConnectionRule = {
  fromComponent: string;
  fromPin: string;
  toComponent: string;
  toPin: string;
  description: string;
};

export type GuidedProject = {
  id: string;
  title: string;
  category: 'Sensor' | 'Output' | 'Automation' | 'Display';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  searchTags: string[];
  summary: string;
  purpose: string;
  workingPrinciple: string;
  requiredComponents: ProjectComponent[];
  steps: string[];
  connections: ConnectionRule[];
  expectedOutput: string;
  code: string;
};

export const guidedProjects: GuidedProject[] = [
  {
    id: 'water_level_detector',
    title: 'Water Level Detector',
    category: 'Sensor',
    difficulty: 'Beginner',
    searchTags: ['water', 'level', 'detector', 'sensor', 'liquid', 'tank', 'water level'],
    summary: 'Detect water presence using a water sensor and sound an alarm with a buzzer.',
    purpose:
      'A water level detector senses the presence or absence of water and triggers an alert. It is commonly used in water tanks, basements, and industrial settings to prevent overflow or flooding.',
    workingPrinciple:
      'The water sensor has exposed traces that conduct when water bridges them, changing the analog voltage on its output pin. The Arduino reads this analog value; when it crosses a threshold, the buzzer is activated to warn of water presence.',
    requiredComponents: [
      { type: 'arduino_uno', label: 'Arduino Uno' },
      { type: 'water_sensor', label: 'Water Sensor' },
      { type: 'buzzer', label: 'Piezo Buzzer' },
      { type: 'battery', label: '9V Battery' },
    ],
    steps: [
      'Place the Arduino Uno in the center of the workspace.',
      'Add the water sensor and buzzer nearby.',
      'Connect the water sensor VCC pin to the Arduino 5V pin.',
      'Connect the water sensor OUT pin to Arduino analog pin A0.',
      'Connect the water sensor GND pin to Arduino GND.',
      'Connect the buzzer positive pin to Arduino digital pin D8.',
      'Connect the buzzer negative pin to Arduino GND.',
      'Connect the battery to power the Arduino (positive to 5V, negative to GND).',
      'Click CHECK OUTPUT to test your circuit.',
    ],
    connections: [
      { fromComponent: 'water_sensor', fromPin: 'vcc', toComponent: 'arduino_uno', toPin: '5V', description: 'Water sensor VCC → Arduino 5V' },
      { fromComponent: 'water_sensor', fromPin: 'out', toComponent: 'arduino_uno', toPin: 'A0', description: 'Water sensor OUT → Arduino A0' },
      { fromComponent: 'water_sensor', fromPin: 'gnd', toComponent: 'arduino_uno', toPin: 'GND', description: 'Water sensor GND → Arduino GND' },
      { fromComponent: 'buzzer', fromPin: 'pos', toComponent: 'arduino_uno', toPin: 'D8', description: 'Buzzer + → Arduino D8' },
      { fromComponent: 'buzzer', fromPin: 'neg', toComponent: 'arduino_uno', toPin: 'GND', description: 'Buzzer - → Arduino GND' },
      { fromComponent: 'battery', fromPin: 'pos', toComponent: 'arduino_uno', toPin: '5V', description: 'Battery + → Arduino 5V' },
      { fromComponent: 'battery', fromPin: 'neg', toComponent: 'arduino_uno', toPin: 'GND', description: 'Battery - → Arduino GND' },
    ],
    expectedOutput:
      '=== CoreLab Simulation Start ===\n[Serial] 9600 baud\nWater Level: 512\n[buzzer 8] freq=1000 Hz\nWater detected! Alarm activated.\n=== Simulation ended (50 iterations) ===',
    code: `int waterSensorPin = A0;
int buzzerPin = 8;
int threshold = 400;

void setup() {
  Serial.begin(9600);
  pinMode(buzzerPin, OUTPUT);
  Serial.println("Water Level Detector Ready");
}

void loop() {
  int waterLevel = analogRead(waterSensorPin);
  Serial.print("Water Level: ");
  Serial.println(waterLevel);

  if (waterLevel > threshold) {
    tone(buzzerPin, 1000);
    Serial.println("Water detected! Alarm activated.");
    delay(500);
  } else {
    noTone(buzzerPin);
    delay(100);
  }
}`,
  },
  {
    id: 'sound_detector',
    title: 'Sound Detector',
    category: 'Sensor',
    difficulty: 'Beginner',
    searchTags: ['sound', 'detector', 'noise', 'microphone', 'mic', 'clap', 'sound detector'],
    summary: 'Detect sound levels using a sound sensor and light an LED when noise exceeds a threshold.',
    purpose:
      'A sound detector monitors ambient noise levels and triggers an action when sound crosses a set threshold. Applications include security systems, baby monitors, and hands-free device control.',
    workingPrinciple:
      'The sound sensor contains a microphone that converts sound waves into an electrical signal. The Arduino reads this signal on an analog pin. When the reading exceeds the threshold, an LED is turned on to indicate sound detection.',
    requiredComponents: [
      { type: 'arduino_uno', label: 'Arduino Uno' },
      { type: 'sound_sensor', label: 'Sound Sensor' },
      { type: 'led', label: 'LED' },
      { type: 'resistor', label: 'Resistor 220Ω' },
      { type: 'battery', label: '9V Battery' },
    ],
    steps: [
      'Place the Arduino Uno in the center of the workspace.',
      'Add the sound sensor, LED, resistor, and battery.',
      'Connect the sound sensor VCC to Arduino 5V.',
      'Connect the sound sensor OUT to Arduino analog pin A0.',
      'Connect the sound sensor GND to Arduino GND.',
      'Connect the resistor leg A to Arduino digital pin D13.',
      'Connect the resistor leg B to the LED anode (+).',
      'Connect the LED cathode (-) to Arduino GND.',
      'Connect the battery positive to Arduino 5V and negative to GND.',
      'Click CHECK OUTPUT to test your circuit.',
    ],
    connections: [
      { fromComponent: 'sound_sensor', fromPin: 'vcc', toComponent: 'arduino_uno', toPin: '5V', description: 'Sound sensor VCC → Arduino 5V' },
      { fromComponent: 'sound_sensor', fromPin: 'out', toComponent: 'arduino_uno', toPin: 'A0', description: 'Sound sensor OUT → Arduino A0' },
      { fromComponent: 'sound_sensor', fromPin: 'gnd', toComponent: 'arduino_uno', toPin: 'GND', description: 'Sound sensor GND → Arduino GND' },
      { fromComponent: 'resistor', fromPin: 'leg1', toComponent: 'arduino_uno', toPin: 'D13', description: 'Resistor A → Arduino D13' },
      { fromComponent: 'resistor', fromPin: 'leg2', toComponent: 'led', toPin: 'anode', description: 'Resistor B → LED +' },
      { fromComponent: 'led', fromPin: 'cathode', toComponent: 'arduino_uno', toPin: 'GND', description: 'LED - → Arduino GND' },
      { fromComponent: 'battery', fromPin: 'pos', toComponent: 'arduino_uno', toPin: '5V', description: 'Battery + → Arduino 5V' },
      { fromComponent: 'battery', fromPin: 'neg', toComponent: 'arduino_uno', toPin: 'GND', description: 'Battery - → Arduino GND' },
    ],
    expectedOutput:
      '=== CoreLab Simulation Start ===\n[Serial] 9600 baud\nSound Level: 350\n[pin 13] LOW\nSound Level: 680\n[pin 13] HIGH\nLoud sound detected! LED ON.\n=== Simulation ended (50 iterations) ===',
    code: `int soundSensorPin = A0;
int ledPin = 13;
int threshold = 500;

void setup() {
  Serial.begin(9600);
  pinMode(ledPin, OUTPUT);
  Serial.println("Sound Detector Ready");
}

void loop() {
  int soundLevel = analogRead(soundSensorPin);
  Serial.print("Sound Level: ");
  Serial.println(soundLevel);

  if (soundLevel > threshold) {
    digitalWrite(ledPin, HIGH);
    Serial.println("Loud sound detected! LED ON.");
    delay(300);
  } else {
    digitalWrite(ledPin, LOW);
    delay(100);
  }
}`,
  },
  {
    id: 'automatic_street_light',
    title: 'Automatic Street Light',
    category: 'Automation',
    difficulty: 'Intermediate',
    searchTags: ['automatic', 'street', 'light', 'ldr', 'dark', 'night', 'auto light', 'street light'],
    summary: 'Automatically turn a street light ON at night and OFF during the day using an LDR light sensor.',
    purpose:
      'An automatic street light switches on when darkness falls and turns off at dawn, saving energy without manual operation. It is widely used on roads, highways, and outdoor lighting systems.',
    workingPrinciple:
      'An LDR (Light Dependent Resistor) changes resistance based on light intensity. In bright light, resistance is low and the analog reading is high. In darkness, resistance increases and the reading drops. The Arduino uses this reading to switch an LED that simulates a street lamp.',
    requiredComponents: [
      { type: 'arduino_uno', label: 'Arduino Uno' },
      { type: 'ldr', label: 'LDR (Light Sensor)' },
      { type: 'led', label: 'LED (Street Light)' },
      { type: 'resistor', label: 'Resistor 220Ω' },
      { type: 'battery', label: '9V Battery' },
    ],
    steps: [
      'Place the Arduino Uno in the center of the workspace.',
      'Add the LDR, LED, resistor, and battery.',
      'Connect the LDR leg A to Arduino 5V.',
      'Connect the LDR leg B to Arduino analog pin A0.',
      'Connect the resistor leg A to Arduino digital pin D9 (PWM).',
      'Connect the resistor leg B to the LED anode (+).',
      'Connect the LED cathode (-) to Arduino GND.',
      'Connect the battery positive to Arduino 5V and negative to GND.',
      'Click CHECK OUTPUT to test your circuit.',
    ],
    connections: [
      { fromComponent: 'ldr', fromPin: 'leg1', toComponent: 'arduino_uno', toPin: '5V', description: 'LDR A → Arduino 5V' },
      { fromComponent: 'ldr', fromPin: 'leg2', toComponent: 'arduino_uno', toPin: 'A0', description: 'LDR B → Arduino A0' },
      { fromComponent: 'resistor', fromPin: 'leg1', toComponent: 'arduino_uno', toPin: 'D9', description: 'Resistor A → Arduino D9' },
      { fromComponent: 'resistor', fromPin: 'leg2', toComponent: 'led', toPin: 'anode', description: 'Resistor B → LED +' },
      { fromComponent: 'led', fromPin: 'cathode', toComponent: 'arduino_uno', toPin: 'GND', description: 'LED - → Arduino GND' },
      { fromComponent: 'battery', fromPin: 'pos', toComponent: 'arduino_uno', toPin: '5V', description: 'Battery + → Arduino 5V' },
      { fromComponent: 'battery', fromPin: 'neg', toComponent: 'arduino_uno', toPin: 'GND', description: 'Battery - → Arduino GND' },
    ],
    expectedOutput:
      '=== CoreLab Simulation Start ===\n[Serial] 9600 baud\nLight Level: 180\n[pin 9] PWM=255\nDarkness detected. Street light ON.\n=== Simulation ended (50 iterations) ===',
    code: `int ldrPin = A0;
int ledPin = 9;
int darknessThreshold = 300;

void setup() {
  Serial.begin(9600);
  pinMode(ledPin, OUTPUT);
  Serial.println("Automatic Street Light Ready");
}

void loop() {
  int lightLevel = analogRead(ldrPin);
  Serial.print("Light Level: ");
  Serial.println(lightLevel);

  if (lightLevel < darknessThreshold) {
    analogWrite(ledPin, 255);
    Serial.println("Darkness detected. Street light ON.");
    delay(500);
  } else {
    analogWrite(ledPin, 0);
    delay(200);
  }
}`,
  },
  {
    id: 'temperature_monitor',
    title: 'Temperature Monitor',
    category: 'Sensor',
    difficulty: 'Intermediate',
    searchTags: ['temperature', 'monitor', 'lm35', 'temp', 'thermometer', 'heat', 'temperature monitor'],
    summary: 'Read temperature from an LM35 sensor and display it in the serial monitor.',
    purpose:
      'A temperature monitor continuously measures ambient temperature and reports it. It is used in weather stations, greenhouses, HVAC systems, and industrial process control.',
    workingPrinciple:
      'The LM35 produces 10 mV per degree Celsius. The Arduino reads this voltage on an analog pin and converts it to a temperature reading. The result is printed to the serial monitor for real-time monitoring.',
    requiredComponents: [
      { type: 'arduino_uno', label: 'Arduino Uno' },
      { type: 'temp_sensor', label: 'LM35 Temperature Sensor' },
      { type: 'battery', label: '9V Battery' },
    ],
    steps: [
      'Place the Arduino Uno in the center of the workspace.',
      'Add the LM35 sensor and battery.',
      'Connect the LM35 VCC pin to Arduino 5V.',
      'Connect the LM35 OUT pin to Arduino analog pin A0.',
      'Connect the LM35 GND pin to Arduino GND.',
      'Connect the battery positive to Arduino 5V and negative to GND.',
      'Click CHECK OUTPUT to test your circuit.',
    ],
    connections: [
      { fromComponent: 'temp_sensor', fromPin: 'vcc', toComponent: 'arduino_uno', toPin: '5V', description: 'LM35 VCC → Arduino 5V' },
      { fromComponent: 'temp_sensor', fromPin: 'out', toComponent: 'arduino_uno', toPin: 'A0', description: 'LM35 OUT → Arduino A0' },
      { fromComponent: 'temp_sensor', fromPin: 'gnd', toComponent: 'arduino_uno', toPin: 'GND', description: 'LM35 GND → Arduino GND' },
      { fromComponent: 'battery', fromPin: 'pos', toComponent: 'arduino_uno', toPin: '5V', description: 'Battery + → Arduino 5V' },
      { fromComponent: 'battery', fromPin: 'neg', toComponent: 'arduino_uno', toPin: 'GND', description: 'Battery - → Arduino GND' },
    ],
    expectedOutput:
      '=== CoreLab Simulation Start ===\n[Serial] 9600 baud\nTemperature: 25.00 C\nTemperature: 25.00 C\n=== Simulation ended (50 iterations) ===',
    code: `int tempPin = A0;

void setup() {
  Serial.begin(9600);
  Serial.println("Temperature Monitor Ready");
}

void loop() {
  int rawValue = analogRead(tempPin);
  float voltage = rawValue * (5.0 / 1023.0);
  float temperature = voltage * 100;

  Serial.print("Temperature: ");
  Serial.print(temperature);
  Serial.println(" C");
  delay(1000);
}`,
  },
  {
    id: 'button_led_control',
    title: 'Push Button LED Control',
    category: 'Output',
    difficulty: 'Beginner',
    searchTags: ['button', 'led', 'push', 'switch', 'control', 'toggle', 'button led'],
    summary: 'Turn an LED on and off using a push button switch.',
    purpose:
      'Learn the fundamentals of digital input and output by controlling an LED with a push button. This is the building block for all interactive electronics projects.',
    workingPrinciple:
      'The push button connects to a digital pin configured with INPUT_PULLUP. When pressed, the pin reads LOW. The Arduino detects this state change and turns the LED on by setting a digital output pin HIGH.',
    requiredComponents: [
      { type: 'arduino_uno', label: 'Arduino Uno' },
      { type: 'push_button', label: 'Push Button' },
      { type: 'led', label: 'LED' },
      { type: 'resistor', label: 'Resistor 220Ω' },
      { type: 'battery', label: '9V Battery' },
    ],
    steps: [
      'Place the Arduino Uno in the center of the workspace.',
      'Add the push button, LED, resistor, and battery.',
      'Connect the push button pin 1 to Arduino digital pin D2.',
      'Connect the push button pin 2 to Arduino GND.',
      'Connect the resistor leg A to Arduino digital pin D13.',
      'Connect the resistor leg B to the LED anode (+).',
      'Connect the LED cathode (-) to Arduino GND.',
      'Connect the battery positive to Arduino 5V and negative to GND.',
      'Click CHECK OUTPUT to test your circuit.',
    ],
    connections: [
      { fromComponent: 'push_button', fromPin: 'pin1', toComponent: 'arduino_uno', toPin: 'D2', description: 'Button pin 1 → Arduino D2' },
      { fromComponent: 'push_button', fromPin: 'pin2', toComponent: 'arduino_uno', toPin: 'GND', description: 'Button pin 2 → Arduino GND' },
      { fromComponent: 'resistor', fromPin: 'leg1', toComponent: 'arduino_uno', toPin: 'D13', description: 'Resistor A → Arduino D13' },
      { fromComponent: 'resistor', fromPin: 'leg2', toComponent: 'led', toPin: 'anode', description: 'Resistor B → LED +' },
      { fromComponent: 'led', fromPin: 'cathode', toComponent: 'arduino_uno', toPin: 'GND', description: 'LED - → Arduino GND' },
      { fromComponent: 'battery', fromPin: 'pos', toComponent: 'arduino_uno', toPin: '5V', description: 'Battery + → Arduino 5V' },
      { fromComponent: 'battery', fromPin: 'neg', toComponent: 'arduino_uno', toPin: 'GND', description: 'Battery - → Arduino GND' },
    ],
    expectedOutput:
      '=== CoreLab Simulation Start ===\n[Serial] 9600 baud\nButton pressed!\n[pin 13] HIGH\nLED is ON\n=== Simulation ended (50 iterations) ===',
    code: `int buttonPin = 2;
int ledPin = 13;
bool ledState = false;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
  Serial.println("Button LED Control Ready");
}

void loop() {
  if (digitalRead(buttonPin) == LOW) {
    ledState = !ledState;
    digitalWrite(ledPin, ledState ? HIGH : LOW);
    Serial.print("LED is ");
    Serial.println(ledState ? "ON" : "OFF");
    delay(300);
  }
}`,
  },
  {
    id: 'fire_alarm',
    title: 'Fire Alarm System',
    category: 'Automation',
    difficulty: 'Advanced',
    searchTags: ['fire', 'alarm', 'temperature', 'buzzer', 'safety', 'heat', 'fire alarm'],
    summary: 'Detect high temperatures and trigger a buzzer alarm for fire safety.',
    purpose:
      'A fire alarm system monitors temperature and activates an audible alarm when heat exceeds a dangerous threshold. It is critical for safety in homes, offices, and industrial facilities.',
    workingPrinciple:
      'The LM35 temperature sensor provides real-time temperature readings. When the temperature exceeds 50 degrees Celsius (indicating possible fire), the Arduino activates a buzzer alarm continuously until the temperature drops below the threshold.',
    requiredComponents: [
      { type: 'arduino_uno', label: 'Arduino Uno' },
      { type: 'temp_sensor', label: 'LM35 Temperature Sensor' },
      { type: 'buzzer', label: 'Piezo Buzzer' },
      { type: 'battery', label: '9V Battery' },
    ],
    steps: [
      'Place the Arduino Uno in the center of the workspace.',
      'Add the LM35 sensor, buzzer, and battery.',
      'Connect the LM35 VCC pin to Arduino 5V.',
      'Connect the LM35 OUT pin to Arduino analog pin A0.',
      'Connect the LM35 GND pin to Arduino GND.',
      'Connect the buzzer positive pin to Arduino digital pin D9 (PWM).',
      'Connect the buzzer negative pin to Arduino GND.',
      'Connect the battery positive to Arduino 5V and negative to GND.',
      'Click CHECK OUTPUT to test your circuit.',
    ],
    connections: [
      { fromComponent: 'temp_sensor', fromPin: 'vcc', toComponent: 'arduino_uno', toPin: '5V', description: 'LM35 VCC → Arduino 5V' },
      { fromComponent: 'temp_sensor', fromPin: 'out', toComponent: 'arduino_uno', toPin: 'A0', description: 'LM35 OUT → Arduino A0' },
      { fromComponent: 'temp_sensor', fromPin: 'gnd', toComponent: 'arduino_uno', toPin: 'GND', description: 'LM35 GND → Arduino GND' },
      { fromComponent: 'buzzer', fromPin: 'pos', toComponent: 'arduino_uno', toPin: 'D9', description: 'Buzzer + → Arduino D9' },
      { fromComponent: 'buzzer', fromPin: 'neg', toComponent: 'arduino_uno', toPin: 'GND', description: 'Buzzer - → Arduino GND' },
      { fromComponent: 'battery', fromPin: 'pos', toComponent: 'arduino_uno', toPin: '5V', description: 'Battery + → Arduino 5V' },
      { fromComponent: 'battery', fromPin: 'neg', toComponent: 'arduino_uno', toPin: 'GND', description: 'Battery - → Arduino GND' },
    ],
    expectedOutput:
      '=== CoreLab Simulation Start ===\n[Serial] 9600 baud\nTemp: 25.00 C - Safe\nTemp: 55.00 C\n[buzzer 9] freq=2000 Hz\nFIRE ALARM! Temperature critical!\n=== Simulation ended (50 iterations) ===',
    code: `int tempPin = A0;
int buzzerPin = 9;
float fireThreshold = 50.0;

void setup() {
  Serial.begin(9600);
  pinMode(buzzerPin, OUTPUT);
  Serial.println("Fire Alarm System Ready");
}

void loop() {
  int rawValue = analogRead(tempPin);
  float voltage = rawValue * (5.0 / 1023.0);
  float temperature = voltage * 100;

  Serial.print("Temp: ");
  Serial.print(temperature);
  Serial.print(" C");

  if (temperature > fireThreshold) {
    Serial.println();
    tone(buzzerPin, 2000);
    Serial.println("FIRE ALARM! Temperature critical!");
    delay(500);
  } else {
    noTone(buzzerPin);
    Serial.println(" - Safe");
    delay(1000);
  }
}`,
  },
];

export type CorrectEndpoint = {
  comp: string;
  pin: string;
  partnerComp: string;
  partnerPin: string;
};

export type WrongConnection = {
  fromComp: string;
  fromPin: string;
  toComp: string;
  toPin: string;
  correct: CorrectEndpoint | null;
};

export type ValidationResult = {
  passed: boolean;
  missingConnections: string[];
  wrongConnections: WrongConnection[];
  extraComponentCount: number;
  missingComponentTypes: string[];
  totalRequired: number;
  totalConnected: number;
};

export type Wire = {
  uid: string;
  fromComp: string;
  fromPin: string;
  toComp: string;
  toPin: string;
};

export type PlacedComponent = {
  uid: string;
  type: string;
  x: number;
  y: number;
};

function normalizeWire(w: Wire): string {
  const a = `${w.fromComp}:${w.fromPin}`;
  const b = `${w.toComp}:${w.toPin}`;
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function validateCircuit(
  project: GuidedProject,
  components: PlacedComponent[],
  wires: Wire[]
): ValidationResult {
  const placedTypes = new Set(components.map((c) => c.type));
  const missingComponentTypes = project.requiredComponents
    .map((rc) => rc.type)
    .filter((t) => !placedTypes.has(t));

  const requiredSet = new Set(project.connections.map(normalizeWireFromRule));
  const placedWireSet = new Set(wires.map(normalizeWire));

  const missingConnections: string[] = [];
  for (const rule of project.connections) {
    const key = normalizeWireFromRule(rule);
    if (!placedWireSet.has(key)) {
      missingConnections.push(rule.description);
    }
  }

  const wrongConnections: WrongConnection[] = [];
  for (const w of wires) {
    if (requiredSet.has(normalizeWire(w))) continue;
    wrongConnections.push({
      fromComp: w.fromComp,
      fromPin: w.fromPin,
      toComp: w.toComp,
      toPin: w.toPin,
      correct: findCorrectEndpoint(project, w.fromComp, w.fromPin) ?? findCorrectEndpoint(project, w.toComp, w.toPin),
    });
  }

  const requiredTypeCount = new Map<string, number>();
  for (const rc of project.requiredComponents) {
    requiredTypeCount.set(rc.type, (requiredTypeCount.get(rc.type) || 0) + 1);
  }
  const placedTypeCount = new Map<string, number>();
  for (const c of components) {
    placedTypeCount.set(c.type, (placedTypeCount.get(c.type) || 0) + 1);
  }
  let extraComponentCount = 0;
  for (const [type, count] of placedTypeCount) {
    const required = requiredTypeCount.get(type) || 0;
    if (count > required) extraComponentCount += count - required;
  }

  const totalConnected = project.connections.length - missingConnections.length;

  return {
    passed: missingConnections.length === 0 && missingComponentTypes.length === 0 && wrongConnections.length === 0 && extraComponentCount === 0,
    missingConnections,
    wrongConnections,
    extraComponentCount,
    missingComponentTypes,
    totalRequired: project.connections.length,
    totalConnected,
  };
}

function findCorrectEndpoint(project: GuidedProject, comp: string, pin: string): CorrectEndpoint | null {
  for (const rule of project.connections) {
    if (rule.fromComponent === comp && rule.fromPin === pin) {
      return { comp, pin, partnerComp: rule.toComponent, partnerPin: rule.toPin };
    }
    if (rule.toComponent === comp && rule.toPin === pin) {
      return { comp, pin, partnerComp: rule.fromComponent, partnerPin: rule.fromPin };
    }
  }
  return null;
}

function normalizeWireFromRule(rule: ConnectionRule): string {
  const a = `${rule.fromComponent}:${rule.fromPin}`;
  const b = `${rule.toComponent}:${rule.toPin}`;
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function getProjectById(id: string): GuidedProject | undefined {
  return guidedProjects.find((p) => p.id === id);
}
