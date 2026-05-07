import React from 'react';
import { Image } from 'react-native';

type Props = {
  size?: number;
  color?: string;
};

const FreeIconImage = require('../../assets/images/FreeIcon.png');
const ProIconImage = require('../../assets/images/ProIcon.png');

export function FreeIcon({ size = 22, color }: Props) {
  return (
    <Image
      source={FreeIconImage}
      style={{ width: size, height: size, tintColor: color }}
      resizeMode="contain"
    />
  );
}

export function ProIcon({ size = 22, color }: Props) {
  return (
    <Image
      source={ProIconImage}
      style={{ width: size, height: size, tintColor: color }}
      resizeMode="contain"
    />
  );
}
