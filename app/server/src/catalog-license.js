export const SRD_ATTRIBUTION =
  'This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.'

export const SRD_LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/'

export const SRD_LICENSE_LEGAL_URL = 'https://creativecommons.org/licenses/by/4.0/legalcode'

export const SRD_MODIFICATIONS =
  'O conteúdo do SRD 5.2.1 foi convertido em snapshot JSON versionado e normalizado para consulta. As descrições foram parcialmente traduzidas e adaptadas para português brasileiro (PT-BR) a partir do texto em inglês do SRD 5.2.1, como tradução de apoio; os nomes canônicos e os campos mecânicos permanecem em inglês, e a interface, os rótulos e os resumos de metadados estão em PT-BR. O snapshot original é mantido intacto ao lado do overlay de tradução; onde ainda não há tradução, o texto aparece somente em inglês.'

export function buildCatalogLicense(manifest) {
  return {
    edition: 'SRD 5.2.1 (2024)',
    attribution: SRD_ATTRIBUTION,
    license: 'CC BY 4.0',
    licenseUrl: SRD_LICENSE_URL,
    licenseLegalUrl: SRD_LICENSE_LEGAL_URL,
    source: {
      repository: manifest.source.repository,
      commit: manifest.source.commit,
      generatedAt: manifest.generatedAt,
    },
    snapshot: {
      file: manifest.snapshot.file,
      sha256: manifest.snapshot.sha256,
    },
    modifications: SRD_MODIFICATIONS,
  }
}
