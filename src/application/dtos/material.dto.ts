export interface MaterialOutput {
  id_mat: number;
  codigo: number;
  nomMaterial: string;
}

export interface CreateMaterialInput {
  codigo: number;
  nomMaterial: string;
}

export type UpdateMaterialInput = Partial<CreateMaterialInput>;
