interface MolecularProperties {
  molecularWeight: number;
  logP: number;
  tpsa: number;
  hbd: number;
  hba: number;
}

interface MolecularPropertiesProps {
  properties: MolecularProperties;
}

export default function MolecularProperties({ properties }: MolecularPropertiesProps) {
  return (
    <div className="grid grid-cols-5 gap-2 pt-4 border-t border-border">
      <div className="text-center">
        <div className="text-xs text-muted-foreground">MW</div>
        <div className="text-sm font-semibold text-foreground">
          {properties.molecularWeight.toFixed(2)}
        </div>
      </div>
      <div className="text-center">
        <div className="text-xs text-muted-foreground">LogP</div>
        <div className="text-sm font-semibold text-foreground">
          {properties.logP.toFixed(2)}
        </div>
      </div>
      <div className="text-center">
        <div className="text-xs text-muted-foreground">TPSA</div>
        <div className="text-sm font-semibold text-foreground">
          {properties.tpsa.toFixed(1)}
        </div>
      </div>
      <div className="text-center">
        <div className="text-xs text-muted-foreground">HBD</div>
        <div className="text-sm font-semibold text-foreground">
          {properties.hbd}
        </div>
      </div>
      <div className="text-center">
        <div className="text-xs text-muted-foreground">HBA</div>
        <div className="text-sm font-semibold text-foreground">
          {properties.hba}
        </div>
      </div>
    </div>
  );
}
