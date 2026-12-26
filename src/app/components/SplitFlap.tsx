"use client";

import { CSSProperties, useEffect, useState } from 'react';
import classNames from 'classnames';

import styles from '@/app/components/SplitFlap.module.scss';

const LETTERS = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789₿');
const FLIP_MS = 80;

// Sizes in em. SplitFlap.module.scss uses the same numbers.
const TILE = 0.65;
const TILE_GAP = 0.06;
const WORD_GAP = 0.42;

// Tiles settle from left to right.
const settlesAt = (position: number) => 8 + position * 3;

const wordWidth = (word: string[]) => word.length * TILE + (word.length - 1) * TILE_GAP;

interface SplitFlapProps {
	text: string;
	label: string; // What screen readers say
}

export function SplitFlap({ text, label }: SplitFlapProps) {
	const [flips, setFlips] = useState(Infinity); // Every tile starts settled
	const [replays, setReplays] = useState(0);

	// Array.from keeps "𝕏" in one piece, where split('') would cut it in two.
	const words = text.toUpperCase().split(' ').map((word) => Array.from(word));
	const length = Array.from(text).length;

	useEffect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			return;
		}

		let count = 0;
		setFlips(count);

		const timer = setInterval(() => {
			count += 1;
			setFlips(count);

			if (count >= settlesAt(length)) {
				clearInterval(timer);
			}
		}, FLIP_MS);

		return () => clearInterval(timer);
	}, [length, replays]);

	const boardSize = {
		'--row': words.reduce((sum, word) => sum + wordWidth(word), 0) + (words.length - 1) * WORD_GAP,
		'--longest-word': Math.max(...words.map(wordWidth)),
	} as CSSProperties;

	let position = 0;

	return (
		<div
			role="img"
			aria-label={label}
			className={styles.frame}
			onMouseEnter={() => setReplays((count) => count + 1)}>
			<div className={styles.board} style={boardSize}>
				{words.map((word, wordIndex) => {
					const start = position;
					position += word.length + 1;

					return (
						<div key={wordIndex} className={styles.word}>
							{word.map((letter, index) => (
								<Tile
									key={index}
									letter={letter}
									position={start + index}
									flips={flips}/>
							))}
						</div>
					);
				})}
			</div>
		</div>
	);
}

interface TileProps {
	letter: string;
	position: number;
	flips: number;
}

function Tile({ letter, position, flips }: TileProps) {
	const settled = flips >= settlesAt(position);
	const shown = settled ? letter : LETTERS[(position * 7 + flips * 11) % LETTERS.length];
	const half = <span className={classNames(shown === '𝕏' && styles.wide)}>{shown}</span>;

	return (
		<div
			className={classNames(styles.tile, !settled && styles.flipping)}
			style={{ '--position': position } as CSSProperties}>
			<span className={classNames(styles.half, styles.top)}>{half}</span>
			<span className={classNames(styles.half, styles.bottom)}>{half}</span>
			{/* The key restarts the drop when a tile starts flipping and when it settles. */}
			<span key={String(settled)} className={classNames(styles.half, styles.top, styles.flap)}>{half}</span>
		</div>
	);
}
