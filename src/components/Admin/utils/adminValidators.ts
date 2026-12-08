import { CompanySettings, NexusBackupPackage } from '../types/adminTypes';

export function validateCnpj(cnpj: string): boolean {
  if (!cnpj) return false;
  const clean = cnpj.replace(/\D/g, '');
  return clean.length === 14;
}

export function validateEmail(email: string): boolean {
  if (!email) return false;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
}

export function validateCompanySettings(company: Partial<CompanySettings>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!company.razaoSocial?.trim()) {
    errors.push('A Razão Social da empresa é obrigatória.');
  }

  if (!company.nomeFantasia?.trim()) {
    errors.push('O Nome Fantasia é obrigatório.');
  }

  if (company.cnpj && !validateCnpj(company.cnpj)) {
    errors.push('CNPJ informado é inválido. Deve conter 14 dígitos.');
  }

  if (company.emailContato && !validateEmail(company.emailContato)) {
    errors.push('E-mail de contato corporativo é inválido.');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateBackupPackage(jsonString: string): { valid: boolean; data?: NexusBackupPackage; error?: string } {
  try {
    const data = JSON.parse(jsonString) as NexusBackupPackage;

    if (!data || typeof data !== 'object') {
      return { valid: false, error: 'O arquivo informado não contém um objeto JSON válido.' };
    }

    if (!data.version || !data.systemSettings) {
      return { valid: false, error: 'O pacote de backup não possui a estrutura mínima compatível do NEXUS.' };
    }

    return {
      valid: true,
      data
    };
  } catch (err: any) {
    return {
      valid: false,
      error: `Erro ao decodificar JSON de backup: ${err.message || 'Arquivo corrompido'}`
    };
  }
}

export function validateUserForm(userData: { name?: string; email?: string; role?: string }): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!userData.name?.trim()) {
    errors.push('O nome do usuário é obrigatório.');
  }

  if (!userData.email || !validateEmail(userData.email)) {
    errors.push('Informe um e-mail corporativo válido para o usuário.');
  }

  if (!userData.role) {
    errors.push('A seleção de função (Perfil RBAC) é obrigatória.');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
