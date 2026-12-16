export interface MaterialProps {
  id?: number;
  codigo: number;
  nomMaterial: string;
}

export class Material {
  id?: number;
  codigo: number;
  nomMaterial: string;

  constructor(props: MaterialProps) {
    this.id = props.id;
    this.codigo = props.codigo;
    this.nomMaterial = props.nomMaterial;
  }
}
