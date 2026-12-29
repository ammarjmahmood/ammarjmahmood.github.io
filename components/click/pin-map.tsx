const pins = [
    ['1', 'loop', 'check'], ['2', 'ground', 'ground'], ['3', '24 V', 'power'], ['4', '24 V', 'power'], ['5', 'ground', 'ground'], ['6', 'CAN H', 'data'], ['7', 'fast', 'data'], ['8', 'tool ID', 'data'],
    ['9', 'sensor', 'data'], ['10', 'ground', 'ground'], ['11', '24 V', 'power'], ['12', '24 V', 'power'], ['13', 'ground', 'ground'], ['14', 'CAN L', 'data'], ['15', 'ground', 'ground'], ['16', 'loop', 'check'],
];
const look: Record<string, string> = {
    power: 'bg-orange-700 text-white border-orange-700',
    ground: 'bg-foreground text-background border-foreground',
    data: 'border-foreground/60',
    check: 'border-dashed border-foreground/60',
};

export function PinMap() {
    return (
        <figure>
            <ol className="grid grid-cols-8 gap-x-1 gap-y-4" aria-label="The 16 pins, looking down on the tool">
                {pins.map(([n, name, kind]) => (
                    <li key={n} className="flex flex-col items-center gap-1.5 text-center">
                        <span className={`grid h-8 w-8 place-items-center rounded-full border-2 text-xs tabular-nums md:h-11 md:w-11 md:text-sm ${look[kind]}`}>{n}</span>
                        <span className="text-[10px] leading-3 text-muted-foreground md:text-xs">{name}</span>
                    </li>
                ))}
            </ol>
            <figcaption className="mt-3 text-sm leading-6 text-muted-foreground">
                Looking down on the tool. No 24 V pin sits next to a data pin, so a bent pin or a metal chip lands on ground.
            </figcaption>
        </figure>
    );
}
