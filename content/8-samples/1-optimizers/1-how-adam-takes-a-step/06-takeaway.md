Take-home

# Adam is momentum plus a step size for every parameter.

It follows the average direction of recent gradients, and divides by their typical size.

???

# In practice

The defaults from the paper, $\alpha = 0.001$, $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$, are where almost everyone starts. The slides here use a much larger $\alpha$ because the toy valleys are small and should be crossed in tens of steps, not thousands.

Most large models today are trained with AdamW, a variant that handles weight decay separately from the gradient. See [[adam]] for that, for the correction for starting at zero, and for the sources.
