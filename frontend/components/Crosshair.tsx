
type CrosshairProps = {
    x: number;
    y: number;
};

const Crosshair = ({ x, y }: CrosshairProps) => {
    return (
        <>
            {/* pionowa linia */}
            <div
                style={{
                    position: 'fixed',
                    top: 0,
                    left: x,
                    width: '1px',
                    height: '100vh',
                    backgroundColor: 'red',
                    pointerEvents: 'none',
                    zIndex: 9999,
                }}
            />

            {/* pozioma linia */}
            <div
                style={{
                    position: 'fixed',
                    top: y,
                    left: 0,
                    height: '1px',
                    width: '100vw',
                    backgroundColor: 'red',
                    pointerEvents: 'none',
                    zIndex: 9999,
                }}
            />
        </>
    );
};

export default Crosshair;